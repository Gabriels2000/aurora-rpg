"""Byte-level invariants against the exact original GLB."""
import sys, importlib.util,copy,hashlib
from pathlib import Path
spec=importlib.util.spec_from_file_location('atlas',Path(__file__).with_name('paint-character-atlas.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a,old=m.read(sys.argv[1]);b,new=m.read(sys.argv[2])
assert new[:len(old)]==old
for k in set(a)-{'accessors','bufferViews','buffers','meshes','materials','images','samplers'}:assert a[k]==b[k],k
assert b['samplers']==[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}]
assert a['accessors']==b['accessors'][:len(a['accessors'])]
assert a['bufferViews']==b['bufferViews'][:len(a['bufferViews'])]
assert len(a['materials'])==len(b['materials'])==5
assert len(a['meshes'])==len(b['meshes'])==38
for oldmesh,newmesh in zip(a['meshes'],b['meshes']):
    q=copy.deepcopy(newmesh)
    for p in q['primitives']:
        uv=m.accessor(b,new,p['attributes'].pop('TEXCOORD_1'))
        assert len(uv)==a['accessors'][p['attributes']['POSITION']]['count']
        assert uv.min()>0 and uv.max()<65535
    assert q==oldmesh
assert [x['name'] for x in b['animations']]==[x['name'] for x in a['animations']]
assert set(x['name'] for x in b['animations'])=={'Idle','Walk','CastLume'}
assert b['bufferViews'][b['images'][0]['bufferView']]['byteLength']<=16384
for x,y in zip(a['materials'],b['materials']):
    q=copy.deepcopy(y);assert q['pbrMetallicRoughness']['baseColorTexture'].pop('texCoord')==1;assert q==x
print('CHARACTER_ATLAS_EXACT_RIG_PASS',len(old),len(new),'38 meshes, 5 materials, 3 clips, original geometry/normal/indices/joints/weights/UV/skeleton/animation bytes identical')
