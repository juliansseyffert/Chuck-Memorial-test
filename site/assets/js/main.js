(function(){
  var nav=document.getElementById('nav');
  if(nav){addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>8)},{passive:true});}

  var btn=document.getElementById('menuBtn'),menu=document.getElementById('mobileMenu');
  if(btn&&menu){
    btn.addEventListener('click',function(){
      var open=menu.classList.toggle('open');
      btn.setAttribute('aria-expanded',open);
      btn.textContent=open?'Close':'Menu';
    });
  }

  var form=document.getElementById('newsForm'),msg=document.getElementById('newsMsg');
  if(form&&msg){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      msg.textContent='Thank you. You are on the list.';
      form.reset();
    });
  }

  document.querySelectorAll('.yr').forEach(function(el){el.textContent=new Date().getFullYear();});

  /* cowboy hat rides a wavy path down the center of the timeline,
     drawing its trail line behind it as you scroll */
  var tl=document.querySelector('.timeline.solo .tl');
  if(tl&&matchMedia('(min-width:1081px)').matches){
    var NS='http://www.w3.org/2000/svg';
    var svg=document.createElementNS(NS,'svg');
    svg.setAttribute('class','hat-trail');
    svg.setAttribute('aria-hidden','true');
    var trail=document.createElementNS(NS,'path');
    trail.setAttribute('fill','none');
    trail.setAttribute('stroke','#502c1e');
    trail.setAttribute('stroke-width','1.5');
    trail.setAttribute('stroke-opacity','.65');
    trail.setAttribute('stroke-linecap','round');
    var rider=document.createElementNS(NS,'svg');
    rider.setAttribute('class','hat-rider');
    rider.setAttribute('aria-hidden','true');
    var hat=document.createElementNS(NS,'image');
    hat.setAttribute('href','assets/img/hat.png');
    hat.setAttribute('width','56');
    hat.setAttribute('height','38');
    svg.appendChild(trail);rider.appendChild(hat);
    tl.appendChild(svg);tl.appendChild(rider);
    var total=0,seed=(Math.random()*1e9)>>>0;
    function buildPath(){
      /* seeded PRNG: same wave on every rebuild, path just extends as images load */
      var s=seed;
      function rnd(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
      var w=tl.clientWidth,h=tl.clientHeight;
      svg.setAttribute('width',w);svg.setAttribute('height',h);
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      rider.setAttribute('width',w);rider.setAttribute('height',h);
      rider.setAttribute('viewBox','0 0 '+w+' '+h);
      var cx=w/2,amp=Math.min(30,w*.026);
      /* anchors: the exact center of every date label */
      var tlR=tl.getBoundingClientRect();
      var pts=[{x:cx,y:0}];
      tl.querySelectorAll('.tl-date').forEach(function(el){
        var r=el.getBoundingClientRect();
        pts.push({x:r.left+r.width/2-tlR.left,y:r.top+r.height/2-tlR.top});
      });
      pts.push({x:cx,y:h-12});
      /* random swirl points between anchors */
      var full=[pts[0]];
      for(var i=1;i<pts.length;i++){
        var a=full[full.length-1],b=pts[i],span=b.y-a.y;
        var n=Math.max(0,Math.round(span/260)-1);
        for(var j=1;j<=n;j++){
          full.push({x:cx+(rnd()*2-1)*amp,y:a.y+span*j/(n+1)});
        }
        full.push(b);
      }
      var d='M'+full[0].x.toFixed(1)+' '+full[0].y.toFixed(1);
      for(i=1;i<full.length;i++){
        var p0=full[i-1],p1=full[i],my=(p0.y+p1.y)/2;
        d+=' C'+p0.x.toFixed(1)+' '+my.toFixed(1)+' '+p1.x.toFixed(1)+' '+my.toFixed(1)+' '+p1.x.toFixed(1)+' '+p1.y.toFixed(1);
      }
      trail.setAttribute('d',d);
      total=trail.getTotalLength();
      trail.setAttribute('stroke-dasharray',total);
      moveHat();
    }
    function moveHat(){
      var r=tl.getBoundingClientRect();
      var p=Math.min(1,Math.max(0,(innerHeight*.58-r.top)/r.height));
      var len=p*total;
      var pt=trail.getPointAtLength(len);
      var ahead=trail.getPointAtLength(Math.min(total,len+24));
      var tilt=Math.max(-14,Math.min(14,(ahead.x-pt.x)*.45));
      hat.setAttribute('transform','translate('+(pt.x-28)+' '+(pt.y-34)+') rotate('+tilt+' 28 34)');
      trail.setAttribute('stroke-dashoffset',total-len);
    }
    addEventListener('scroll',moveHat,{passive:true});
    addEventListener('resize',buildPath,{passive:true});
    addEventListener('load',buildPath);
    if(window.ResizeObserver){new ResizeObserver(buildPath).observe(tl);}
    buildPath();
  }
})();
