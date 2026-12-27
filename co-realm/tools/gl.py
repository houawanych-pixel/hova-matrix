import json,struct,numpy as np
def load(path):
    b=open(path,'rb').read()
    if b[:4]==b'glTF':
        n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); off=20+n; m=struct.unpack('<I',b[off:off+4])[0]; bin_=b[off+8:off+8+m]
    else:
        j=json.loads(b); import os; bin_=open(os.path.join(os.path.dirname(path),j['buffers'][0]['uri']),'rb').read()
    return j,bin_
CT={5126:'f4',5123:'u2',5125:'u4',5121:'u1'}; NC={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,bin_,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype(CT[a['componentType']]); k=NC[a['type']]
    return np.frombuffer(bin_,dtype=dt,count=a['count']*k,offset=o).reshape(a['count'],k).astype(np.float64)
def qmul(a,b):
    x1,y1,z1,w1=a; x2,y2,z2,w2=b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2])
def qinv(q): return np.array([-q[0],-q[1],-q[2],q[3]])/np.dot(q,q)
def slerp(a,b,t):
    d=np.dot(a,b)
    if d<0: b=-b; d=-d
    if d>.9995: r=a+(b-a)*t; return r/np.linalg.norm(r)
    th=np.arccos(d); return (np.sin((1-t)*th)*a+np.sin(t*th)*b)/np.sin(th)
def anim(j,bin_,name):
    A=[a for a in j['animations'] if a['name']==name][0]; ch={}
    for c in A['channels']:
        s=A['samplers'][c['sampler']]; ch[(c['target']['node'],c['target']['path'])]=(acc(j,bin_,s['input'])[:,0],acc(j,bin_,s['output']))
    return ch
def sample(tr,t):
    T,V=tr
    if t<=T[0]: return V[0]
    if t>=T[-1]: return V[-1]
    i=np.searchsorted(T,t)-1; f=(t-T[i])/(T[i+1]-T[i])
    return slerp(V[i],V[i+1],f) if V.shape[1]==4 else V[i]+(V[i+1]-V[i])*f
