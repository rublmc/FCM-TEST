    const images=await page.evaluate(async()=>{
      const keys=await caches.keys(),cache=await caches.open(keys.find(k=>k.startsWith('fcm-test-4701g:')));
      const paths=(await cache.keys()).map(x=>x.url).filter(x=>x.includes('/assets/privatleben/'));
      let bytes=0;
      for(const src of paths){
        const res=await fetch(src);
        if(!res.ok)throw Error('offline '+src);
        const blob=await res.blob();bytes+=blob.size;
        const img=new Image();img.src=URL.createObjectURL(blob);
        try{await img.decode();if(!img.naturalWidth)throw Error('decode '+src)}
        finally{URL.revokeObjectURL(img.src)}
      }
      return [paths.length,bytes];
    });
    console.log('Offline decode',images);
    assert.deepEqual(images,[140,2997216]);
