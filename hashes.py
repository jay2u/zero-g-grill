import blake3,base64,json,os
T={'html':'text/html','js':'text/javascript','png':'image/png','woff2':'font/woff2','webmanifest':'application/manifest+json','txt':'text/plain'}
m={};up={}
for f in sorted(os.listdir('site')):
    b=base64.b64encode(open('site/'+f,'rb').read()).decode();e=f.rsplit('.',1)[1]
    k=blake3.blake3((b+e).encode()).hexdigest()[:32];m['/'+f]=k;up[k]={'key':k,'value':b,'metadata':{'contentType':T[e]},'base64':True}
json.dump(list(up.values()),open('/tmp/up.json','w'));json.dump({'hashes':list(up)},open('/tmp/hashes.json','w'));print(json.dumps(m))
