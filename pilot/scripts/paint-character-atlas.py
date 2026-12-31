"""Author a seam-free projected atlas onto the exact shipped GLB.
Only one new UV accessor per primitive and one new embedded image are appended;
all original rig/animation/mesh/index/UV/weights bytes stay byte-identical.
"""
import argparse, io, json, math, struct
from pathlib import Path
from PIL import Image
import numpy as np

def read(path):
    b=Path(path).read_bytes()
    magic,version,total=struct.unpack_from('<4sII',b)
    assert (magic,version,total)==(b'glTF',2,len(b))
    size,kind=struct.unpack_from('<I4s',b,12);assert kind==b'JSON'
    g=json.loads(b[20:20+size]); n,k=struct.unpack_from('<I4s',b,20+size);assert k==b'BIN\x00'
    return g,bytearray(b[28+size:28+size+n])

def accessor(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    dtype={5122:'<i2',5123:'<u2',5126:'<f4'}[a['componentType']]
    width={'VEC2':2,'VEC3':3}[a['type']]
    sz=np.dtype(dtype).itemsize
    return np.ndarray((a['count'],width),dtype=dtype,buffer=b,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',width*sz),sz)).copy()

def name_kind(name):
    n=name.lower()
    if 'hair' in n or 'fringe' in n:return 'hair'
    if 'scarf' in n:return 'scarf'
    if 'houseemblem' in n:return 'crest'
    if 'boot' in n:return 'leather'
    if 'sleeve' in n:return 'sleeve'
    if 'academic coat' in n:return 'coat'
    if 'trouser' in n or 'glove' in n:return 'darkcloth'
    if any(x in n for x in ('face','ear','neck','nose')):return 'face'
    return 'plain'

def paint(kind,rgb,size):
    # Original hand-designed motifs, not borrowed texture maps.
    y,x=np.mgrid[0:size,0:size]/(size-1); t=np.ones((size,size))
    def line(d,w):return np.exp(-(d/w)**2)
    def wave(f):return np.sin(math.tau*f)
    if kind in ('coat','sleeve','darkcloth','scarf'):
        t+=.045*wave(x*28+y*.9)*wave(y*26)+.03*wave(x*14+y*16)
        t+=.075*wave(x*2.6+.22*wave(y*1.2))
        t-=.11*line(y-.86,.045)
        if kind in ('coat','sleeve'):
            hem=.87+.015*wave(x*1.4);t-=.16*line(y-hem,.008)
            stitch=(wave(x*48)>-.1)*line(y-hem+.017,.008)
            t+=.25*stitch
            if kind=='coat':
                for seam in (.18,.81):
                    curve=seam+.045*wave(y*.6)
                    t-=.21*line(x-curve,.008);t+=.15*line(x-curve-.013,.006)*(wave(y*39)>0)
                t-=.12*line(y-.22-.075*wave(x*.7),.045)
        if kind=='scarf':
            t-=.18*line(y-.17-.035*wave(x*.8),.014)
            t+=.15*line(y-.19-.035*wave(x*.8),.009)
            t-=.18*line(y-.82+.035*wave(x*.8),.015)
    elif kind=='hair':
        curl=x*8 + .65*wave(y*.63+x*.17)+.36*wave(y*1.8+x*.28)
        t+=.075*wave(curl)+.035*wave(curl*2)
        t-=.13*line(np.sin(math.tau*(curl*.5)),.22)
        t+=.075*line(y-.38-.07*wave(x*2),.12)
        t-=.18*line(y-.92,.11)
    elif kind=='leather':
        t+=.045*wave(x*17+y*9)*wave(y*19-x*6)
        t-=.2*line(y-.87,.024);t+=.14*line(y-.83,.009)*(wave(x*38)>0)
        t-=.08*line(x-.12-.03*wave(y),.05);t+=.13*line(y-.38-.09*wave(x),.038)
    elif kind=='crest':
        # Original existing Aurora diamond motif, engraved in the oval crest.
        d=np.abs(x-.5)+.72*np.abs(y-.5)
        t-=.24*line(d-.24,.021);t+=.10*line(d-.265,.015)
        for side in [-1,1]:
            edge=np.abs(x-(.5+side*.19))+np.abs(y-.5)
            t-=.19*line(edge-.065,.018)
        t-=.20*line(d-.085,.023)
    elif kind=='face':
        t+=.04*line(y-.35,.28)-.045*line(y-.82,.16)
    t=np.clip(t,.69,1.18);t=np.round(t*24)/24
    pixels=np.clip(np.array(rgb[:3])[None,None,:]*t[:,:,None],0,255).astype(np.uint8)
    return Image.fromarray(pixels,'RGB')

def main(src,dst,atlas_path):
    g,b=read(src); old_view=g['bufferViews'][g['images'][0]['bufferView']]
    start=old_view.get('byteOffset',0);palette=Image.open(io.BytesIO(b[start:start+old_view['byteLength']])).convert('RGB')
    entries={};meshes=[]
    for node in g['nodes']:
        if 'mesh' not in node:continue
        for p in g['meshes'][node['mesh']]['primitives']:
            a=p['attributes'];uv=accessor(g,b,a['TEXCOORD_0'])/65535
            rgb=palette.getpixel((min(63,int(uv[0,0]*64)),min(3,int(uv[0,1]*4))))
            assert all(palette.getpixel((min(63,int(u*64)),min(3,int(v*4))))==rgb for u,v in uv)
            key=(name_kind(node['name']),rgb)
            if key not in entries:entries[key]=len(entries)
            meshes.append((node,p,key))
    assert len(entries)<=16
    # 4x4 cells, with 8px of same-color padding around each projected island.
    cell=92; size=cell*4; atlas=Image.new('RGB',(size,size))
    for (kind,rgb),i in entries.items():atlas.paste(paint(kind,rgb,cell),(i%4*cell,i//4*cell))
    # Quantized indexed PNG retains local offline compatibility; obey the
    # existing 16KiB PNG gate. No new material or shader.
    atlas=atlas.quantize(colors=128,dither=Image.Dither.NONE)
    out=io.BytesIO();atlas.save(out,format='PNG',optimize=True)
    if len(out.getvalue())>16384:
        atlas=atlas.quantize(colors=72,dither=Image.Dither.NONE);out=io.BytesIO();atlas.save(out,format='PNG',optimize=True)
    assert len(out.getvalue())<=16384, len(out.getvalue())
    def append(data,target=None):
        b.extend(b'\0'*(-len(b)%4));offset=len(b);b.extend(data)
        view={'buffer':0,'byteOffset':offset,'byteLength':len(data)}
        if target:view['target']=target
        i=len(g['bufferViews']);g['bufferViews'].append(view);return i
    for node,p,key in meshes:
        a=p['attributes'];pos=accessor(g,b,a['POSITION']).astype(float)
        lo=pos.min(axis=0);hi=pos.max(axis=0);n=(pos-lo)/np.maximum(hi-lo,1e-6)
        # +Z front and x side each contribute to U; no seam or topology split.
        u=.7*n[:,0]+.3*n[:,2];v=1-n[:,1]
        i=entries[key];x=i%4*cell;y=i//4*cell
        uv=np.stack(((x+8+(cell-16)*u)/size,(y+8+(cell-16)*v)/size),axis=1)
        values=np.rint(uv*65535).astype('<u2');view=append(values.tobytes(),34962)
        a['TEXCOORD_1']=len(g['accessors']);g['accessors'].append({'bufferView':view,'componentType':5123,'normalized':True,'count':len(values),'type':'VEC2'})
    image_view=append(out.getvalue());g['images'][0]={'name':'AuroraHandPaintedAtlas','mimeType':'image/png','bufferView':image_view}
    g['samplers'][0].update({'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071})
    for m in g['materials']:m['pbrMetallicRoughness']['baseColorTexture']['texCoord']=1
    b.extend(b'\0'*(-len(b)%4));g['buffers'][0]['byteLength']=len(b)
    js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    data=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
    assert len(data)<1536*1024
    Path(dst).write_bytes(data);Path(atlas_path).write_bytes(out.getvalue())
    print('PROTAGONIST_ATLAS',len(data),'PNG',len(out.getvalue()),'cells',len(entries),'UVs',len(meshes))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('destination');p.add_argument('atlas');a=p.parse_args();main(a.source,a.destination,a.atlas)
