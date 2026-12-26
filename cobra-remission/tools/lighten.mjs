import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,textureCompress,dedup,prune,dequantize} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(process.argv[2]);
await d.transform(dequantize(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:30000/485160,error:0.02}),textureCompress({encoder:sharp,targetFormat:'jpeg',resize:[1024,1024],quality:86}),dedup(),prune());
for(const e of d.getRoot().listExtensionsUsed())e.dispose();
await io.write(process.argv[3],d);
for(const n of d.getRoot().listNodes().slice(0,6))console.log(n.getName(),n.getTranslation(),n.getRotation(),n.getScale());
