"""Surgically flatten the verified baked/quantized courtyard GLB medallion.
No Blender re-export, no texture recompression. Only precisely selected
vertices/normals and the teal material exclusively shared by the old dais.
Usage: python blender/flatten_courtyard_medallion.py INPUT.glb OUTPUT.glb
"""
import argparse, copy, hashlib, json, math, struct, pathlib
SOURCE_SHA256 = "fe33c6b5c988acf4e39cc0c5c1a887bf795a26aa2213371fd1e2f97a329cfb45"
EXPECTED = {5:(2069,714), 7:(1770,590), 8:(971,324)}
def unpack_glb(blob):
    magic,version,length=struct.unpack_from("<4sII",blob)
    assert (magic,version,length)==(b"glTF",2,len(blob))
    jslen,tag=struct.unpack_from("<I4s",blob,12);assert tag==b"JSON"
    data=json.loads(blob[20:20+jslen]);n,tag=struct.unpack_from("<I4s",blob,20+jslen);assert tag==b"BIN\0"
    buf=bytearray(blob[28+jslen:28+jslen+n]);return data,buf

def pack_glb(data,buf):
    js=json.dumps(data,separators=(",",":"),ensure_ascii=False).encode()
    js+=b" "*((-len(js))%4);buf+=b"\0"*((-len(buf))%4)
    return struct.pack("<4sII",b"glTF",2,28+len(js)+len(buf))+struct.pack("<I4s",len(js),b"JSON")+js+struct.pack("<I4s",len(buf),b"BIN\0")+buf

def pointer(data,accessor): 
    a=data["accessors"][accessor];v=data["bufferViews"][a["bufferView"]]
    return a,v,v.get("byteOffset",0)+a.get("byteOffset",0)
def vertices(data,buf,accessor):
    a,v,start=pointer(data,accessor);assert a["componentType"]==5122 and a["type"]=="VEC3" and a["normalized"]
    stride=v.get("byteStride",6)
    return [struct.unpack_from("<hhh",buf,start+i*stride) for i in range(a["count"])],start,stride
def quant(x):
    return min(32767,max(-32767,round(x*32767)))
def flatten(blob):
    assert hashlib.sha256(blob).hexdigest()==SOURCE_SHA256,"Expected exact baked GLB; do not patch unknown assets"
    data,buf=unpack_glb(blob);report=[]
    assert len(data["meshes"])==18 and len(data["materials"])==18
    for ni in EXPECTED:
        node=data["nodes"][ni];mesh=data["meshes"][node["mesh"]];p=mesh["primitives"][0];assert len(mesh["primitives"])==1 and p["material"]==ni
        assert not node.get("rotation") and len(set(node["scale"]))==1
        scale=node["scale"][0];t=node["translation"]
        pos,po,ps=vertices(data,buf,p["attributes"]["POSITION"]);norm,no,ns=vertices(data,buf,p["attributes"]["NORMAL"])
        world=[tuple(q[i]/32767*scale+t[i] for i in range(3)) for q in pos]
        sel={i for i,(x,y,z) in enumerate(world) if math.hypot(x,z-8.4)<1.62 and 0<y<.4}
        a,v,start=pointer(data,p["indices"]);assert a["type"]=="SCALAR" and a["componentType"]==5123 and a["count"]%3==0
        idx=struct.unpack_from("<"+"H"*a["count"],buf,start);stay=[];mark=[]
        for i in range(0,len(idx),3):
            q=idx[i:i+3];n=sum(k in sel for k in q);assert n in (0,3),"Triangle crosses boundary"
            (mark if n else stay).extend(q)
        assert (len(sel),len(mark)//3)==EXPECTED[ni]
        ys=[]
        for i in sel:
            x,y,z=world[i]
            # Existing pavers sit at y=.025–.121. Top surface only 1–3cm above.
            if ni==5:lo,hi,bot,top=(.05,.19,.104,.130) if y<.21 else (.242,.278,.137,.142)
            elif ni==7:lo,hi,bot,top=(.25,.33,.134,.141)
            else:lo,hi,bot,top=(.175,.245,.128,.137)
            sy=(top-bot)/(hi-lo);height=bot+(y-lo)*sy;ys.append(height)
            q=pos[i];pos[i]=(q[0],quant((height-t[1])/scale),q[2])
            struct.pack_into("<hhh",buf,po+i*ps,*pos[i])
            nx,ny,nz=norm[i];adj=(nx,ny/sy,nz);mag=math.sqrt(sum(n*n for n in adj))
            if mag:struct.pack_into("<hhh",buf,no+i*ns,*(quant(n/mag) for n in adj))
        pa=data["accessors"][p["attributes"]["POSITION"]];pa["min"]=[min(q[j] for q in pos) for j in range(3)];pa["max"]=[max(q[j] for q in pos) for j in range(3)]
        # Keep original index buffers, primitive counts and material signatures:
        # current runtime verifies 540 shared-teal triangles (216 obsolete
        # dais removed, 324 real medallion retained) and 1810 amber triangles
        # for independent lantern emission. No new draws, no change to amber.
        if ni==8:
            # Precisely the 324 medallion plus 216 legacy dais triangles;
            # the latter is removed by the existing independently-tested audit.
            assert len(idx)//3==540 and len(stay)//3==216
            m=data["materials"][ni]
            m["emissiveFactor"]=[0,0,0]
            pbr=m["pbrMetallicRoughness"];pbr["metallicFactor"]=.07;pbr["roughnessFactor"]=.92
            pbr["baseColorFactor"]=[.57,.65,.58,1]
        report.append({"mesh":ni,"vertices":len(sel),"triangles":len(mark)//3,"beforeY":[min(world[i][1] for i in sel),max(world[i][1] for i in sel)],"afterY":[min(ys),max(ys)]})
    data["buffers"][0]["byteLength"]=len(buf);return pack_glb(data,buf),report

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("src",type=pathlib.Path);p.add_argument("dst",type=pathlib.Path);a=p.parse_args()
    original=a.src.read_bytes();result,report=flatten(original);a.dst.write_bytes(result)
    print(json.dumps({"sourceSHA256":hashlib.sha256(original).hexdigest(),"outputSHA256":hashlib.sha256(result).hexdigest(),"sourceBytes":len(original),"outputBytes":len(result),"parts":report},indent=2))
