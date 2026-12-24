# Run Real-ESRGAN's anime model (BSD-3) on the CPU: read the weights without torch, build the network in ONNX.
import zipfile, pickle, io, numpy as np, onnx, glob, os
from onnx import helper as h, numpy_helper as nh, TensorProto as T
import onnxruntime as ort
from PIL import Image
z=zipfile.ZipFile('/tmp/up/m.pth'); root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
class Stub: pass
def rebuild(storage,off,size,stride,*a): t,key,_,n=storage[1:5]; d=np.frombuffer(z.read(f'{root}data/{key}'),{'FloatStorage':np.float32,'HalfStorage':np.float16}[t]); return d[off:off+int(np.prod(size))].reshape(size).astype(np.float32)
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if n=='_rebuild_tensor_v2': return rebuild
        if n=='OrderedDict': import collections; return collections.OrderedDict
        if n.endswith('Storage'): return n
        raise pickle.UnpicklingError(m+'.'+n)
    def persistent_load(s,p): return p
w=U(io.BytesIO(z.read(root+'data.pkl'))).load(); w=w.get('params_ema',w.get('params',w)); print(len(w))
N=[]; I=[nh.from_array(np.array([.2],np.float32),'k')]; c=[0]
def nd(op,i,**k): c[0]+=1; o=f'v{c[0]}'; N.append(h.make_node(op,i,[o],**k)); return o
def conv(x,n):
    for s in('weight','bias'): I.append(nh.from_array(w[f'{n}.{s}'],f'{n}.{s}'))
    return nd('Conv',[x,n+'.weight',n+'.bias'],pads=[1]*4)
lr=lambda x: nd('LeakyRelu',[x],alpha=.2)
def rdb(x,n):
    f=[x]
    for i in range(1,5): f.append(lr(conv(f[0] if i==1 else nd('Concat',f,axis=1),f'{n}.conv{i}')))
    return nd('Add',[nd('Mul',[conv(nd('Concat',f,axis=1),n+'.conv5'),'k']),x])
I.append(nh.from_array(np.array([1,1,2,2],np.float32),'sc')); up=lambda x: nd('Resize',[x,'','sc'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric')
f=conv('x','conv_first'); b=f
for i in range(6):
    r=b
    for j in(1,2,3): r=rdb(r,f'body.{i}.rdb{j}')
    b=nd('Add',[nd('Mul',[r,'k']),b])
f=nd('Add',[f,conv(b,'conv_body')]); f=lr(conv(up(f),'conv_up1')); f=lr(conv(up(f),'conv_up2')); y=conv(lr(conv(f,'conv_hr')),'conv_last')
g=h.make_graph(N,'g',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info(y,T.FLOAT,None)],I); m=h.make_model(g,opset_imports=[h.make_opsetid('',13)]); m.ir_version=8
S=ort.InferenceSession(m.SerializeToString(),providers=['CPUExecutionProvider'])
def run(im): a=np.asarray(im.convert('RGB'),np.float32).transpose(2,0,1)[None]/255; o=S.run(None,{'x':a})[0][0]; return Image.fromarray((o.clip(0,1)*255+.5).astype(np.uint8).transpose(1,2,0))
if __name__=='__main__':
    O='/home/claude/tabletop/markers4x/'; os.makedirs(O,exist_ok=True); import json,time
    im=Image.open('/mnt/user-data/uploads/73f238e1-image.png').convert('RGB'); X=[0,257,513,768,1023,1279,1536]; Y=[1,256,512,767,1023]
    ids=[l['id'] for l in json.loads(open('/home/claude/hova-matrix/homelancer-tabletop/markers/markers.js').read().split('window.MARKERS = ')[1].rstrip(';\n'))]; t=time.time()
    for i,s in enumerate(ids): r,c_=divmod(i,6); run(im.crop((X[c_]+3,Y[r]+3,X[c_+1]-2,Y[r+1]-2))).save(O+s+'.png')
    print(round(time.time()-t))
