(function() {
  'use strict';

  // ===== GAME DATA =====
  var LEVEL_NAMES = [
    'Buy Low, Sell High',
    'The Great Train Robbery',
    'The Swindle',
    'Balloon Escape',
    'Railroad Tycoon'
  ];
  var LEVEL_ICONS = ['📈','🚂','💰','🎈','🏗️'];

  var L1_QUIZ = [
    {text:'What is a share of stock?', opts:['A loan to a company','A small piece of ownership in a company','A type of bank account','A government bond'], correct:1},
    {text:'You buy a share at $10 and sell at $15. What is your profit?', opts:['$5','$10','$15','$25'], correct:0},
    {text:'What is "return on investment"?', opts:['The money you started with','How much you gained compared to what you spent','The price of a stock','A type of tax'], correct:1}
  ];

  var L2_ITEM_TYPES = [
    {name:'Gold Bag',value:100,color:'#DAA520',icon:'💰'},
    {name:'Silver Bar',value:50,color:'#C0C0C0',icon:'🥈'},
    {name:'Stock Certificate',value:200,color:'#E8F5E9',icon:'📜'},
    {name:'Dynamite',value:-100,color:'#D32F2F',icon:'🧨'}
  ];

  var L2_QUIZ = [
    {text:'You skipped items worth more than what you grabbed. What is this called?',opts:['Opportunity cost','Interest rate','Dividend','Market cap'],correct:0},
    {text:'What is opportunity cost?',opts:['The price of an opportunity','The value of what you gave up by choosing something else','A fee for trading stocks','The cost of running a business'],correct:1}
  ];

  var L3_QUIZ = [
    {text:'If you invest $100 at 10% per year for 2 years with compound interest, how much do you have?',opts:['$120','$121','$110','$130'],correct:1},
    {text:'What is diversification?',opts:['Buying one great stock','Spreading money across different investments to reduce risk','Selling everything at once','Borrowing money to invest'],correct:1},
    {text:'Which is safer: all money in one stock, or spread across several?',opts:['All in one stock','Spread across several','It makes no difference','Neither is safe'],correct:1}
  ];

  var L4_QUIZ = [
    {text:'Why did the balloon fuel price go up when supply dropped?',opts:['The store owner was greedy','Supply went down but demand stayed the same','The fuel got better quality','The government raised taxes'],correct:1},
    {text:'What is supply and demand?',opts:['A math formula','How the amount available and desire to buy affect price','A type of investment','A stock market rule'],correct:1}
  ];

  var L5_QUIZ = [
    {text:'What are dividends?',opts:['Payments a company makes to shareholders from profits','Fees you pay to buy stock','The price of a share','Money the government gives companies'],correct:0},
    {text:'Your stock is $50/share and you own 20 shares. What is your investment worth?',opts:['$500','$1,000','$70','$1,500'],correct:1},
    {text:'If revenue is $500 and costs are $350, what is the profit?',opts:['$850','$350','$150','$500'],correct:2},
    {text:'Should a company always pay dividends?',opts:['Yes, always','No, growing companies often reinvest profits instead','Only if the CEO wants to','Dividends are illegal'],correct:1},
    {text:'When balloon fuel supply dropped, the price went up. This demonstrates:',opts:['Compound interest','Supply and demand','Diversification','Opportunity cost'],correct:1}
  ];

  var FEEDBACK_3 = ['Outstanding, partner! You\'re a true tycoon!','Yeehaw! Perfect score!'];
  var FEEDBACK_2 = ['Well done, outlaw! Almost perfect!','Good riding! Keep it up!'];
  var FEEDBACK_1 = ['Not bad for a greenhorn! Try again?'];
  var FEEDBACK_0 = ['Even the best outlaws fail sometimes. Try again!'];

  var INTRO_TEXTS = [
    'Welcome to the stock market, partner! Pacific Railroad Co. shares are trading. Buy when the price is LOW, sell when it\'s HIGH, and pocket the profit!',
    'Time for a heist! Jump across the train cars and grab the most valuable loot. But you can only carry 3 items — choose wisely!',
    'Invest your loot in different companies. Some are safe, some are risky. Spread your money around and watch it grow over 3 years!',
    'The sheriff\'s on your tail! Escape using purple balloons! Dodge obstacles and collect coins. Watch out — balloon fuel gets pricey when it\'s scarce!',
    'Time to go legit! Build your own railroad company. Allocate your capital wisely across tracks, locomotives, workers, and marketing!'
  ];

  // ===== STATE =====
  var $area, $nav, twInt = null, stockInt = null, timerInt = null, animId = null;

  var state = {
    screen:'TITLE', level:-1,
    scores:[0,0,0,0,0], stars:[0,0,0,0,0],
    unlocked:[true,false,false,false,false],
    total:0, muted:false,
    lScore:0, qIdx:0, phase:'play',
    stockPrice:50, stockHistory:[], hasBought:false, buyPrice:0, tradeRound:0, tradeProfits:[],
    currentCar:0, inventory:[], carItems:[],
    investments:{railroad:0,mine:0,store:0}, investRound:0, investTotal:500,
    balloons:3, playerX:170, coins:0, obstacles:[], gameActive:false, balloonSection:0, balloonScore:0,
    allocations:{tracks:0,locos:0,workers:0,marketing:0}, remainingCap:1000
  };

  function resetLevel() {
    state.lScore=0; state.qIdx=0; state.phase='play';
    state.stockPrice=50; state.stockHistory=[]; state.hasBought=false; state.buyPrice=0; state.tradeRound=0; state.tradeProfits=[];
    state.currentCar=0; state.inventory=[]; state.carItems=[];
    state.investments={railroad:0,mine:0,store:0}; state.investRound=0; state.investTotal=500;
    state.balloons=3; state.playerX=170; state.coins=0; state.obstacles=[]; state.gameActive=false; state.balloonSection=0; state.balloonScore=0;
    state.allocations={tracks:0,locos:0,workers:0,marketing:0}; state.remainingCap=1000;
  }

  // ===== HELPERS =====
  function $(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}

  function cloneSVG(id,w,h){
    var a=document.getElementById(id);
    if(!a)return $('span','','?');
    var c=a.cloneNode(true);c.removeAttribute('id');c.style.display='block';
    if(w)c.setAttribute('width',w);if(h)c.setAttribute('height',h);return c;
  }

  function snd(type){
    if(state.muted)return;
    try{
      var c=new(window.AudioContext||window.webkitAudioContext)();
      var o=c.createOscillator(),g=c.createGain();
      g.gain.value=0.12;o.connect(g);g.connect(c.destination);
      if(type==='ok'){o.type='sine';o.frequency.value=880;g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.2);o.start();o.stop(c.currentTime+0.2);}
      else if(type==='no'){o.type='sawtooth';o.frequency.value=220;g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.3);o.start();o.stop(c.currentTime+0.3);}
      else if(type==='win'){o.type='sine';o.frequency.setValueAtTime(523,c.currentTime);o.frequency.setValueAtTime(659,c.currentTime+0.15);o.frequency.setValueAtTime(784,c.currentTime+0.3);o.frequency.setValueAtTime(1047,c.currentTime+0.45);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.7);o.start();o.stop(c.currentTime+0.7);}
      else if(type==='coin'){o.type='sine';o.frequency.setValueAtTime(1200,c.currentTime);o.frequency.setValueAtTime(1600,c.currentTime+0.08);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.15);o.start();o.stop(c.currentTime+0.15);}
      else{o.type='sine';o.frequency.value=660;g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.08);o.start();o.stop(c.currentTime+0.08);}
    }catch(e){}
  }

  function calcStars(s,mx){var p=(s/mx)*100;return p>=90?3:p>=60?2:p>=20?1:0;}
  function feedback(st){var m=st===3?FEEDBACK_3:st===2?FEEDBACK_2:st===1?FEEDBACK_1:FEEDBACK_0;return m[Math.floor(Math.random()*m.length)];}

  function typeWriter(el,txt,cb){
    var i=0;el.textContent='';
    twInt=setInterval(function(){
      if(i<txt.length){el.textContent+=txt[i];i++;}
      else{clearInterval(twInt);twInt=null;if(cb)cb();}
    },20);
  }

  function confetti(ct,n){
    var cols=['#DAA520','#FFD700','#FFA500','#8B4513','#D32F2F','#87CEEB','#E65100'];
    for(var i=0;i<n;i++){
      var p=$('div','confetti-piece');
      p.style.left=Math.random()*100+'%';p.style.top='-10px';
      p.style.width=(5+Math.random()*8)+'px';p.style.height=(5+Math.random()*8)+'px';
      p.style.background=cols[Math.floor(Math.random()*cols.length)];
      p.style.borderRadius=Math.random()>0.5?'50%':'2px';
      p.style.animationDelay=(Math.random()*2)+'s';
      p.style.animationDuration=(2+Math.random()*2)+'s';
      ct.appendChild(p);
    }
  }

  function mascot(size){return cloneSVG('asset-dolores',size||70,(size||70)*1.4);}

  function save(){try{localStorage.setItem('outlaw_express',JSON.stringify({s:state.scores,st:state.stars,u:state.unlocked,t:state.total}));}catch(e){}}
  function load(){try{var d=JSON.parse(localStorage.getItem('outlaw_express'));if(d){state.scores=d.s;state.stars=d.st;state.unlocked=d.u;state.total=d.t;}}catch(e){}}
  function resetAll(){state.scores=[0,0,0,0,0];state.stars=[0,0,0,0,0];state.unlocked=[true,false,false,false,false];state.total=0;save();}

  function stopTimers(){
    if(twInt){clearInterval(twInt);twInt=null;}
    if(stockInt){clearInterval(stockInt);stockInt=null;}
    if(timerInt){clearInterval(timerInt);timerInt=null;}
    if(animId){cancelAnimationFrame(animId);animId=null;}
    state.gameActive=false;
  }

  // ===== NAVIGATION =====
  function go(screen){
    stopTimers();
    $area.innerHTML='';
    state.screen=screen;
    switch(screen){
      case'TITLE':renderTitle();break;
      case'SELECT':renderSelect();break;
      case'INTRO':renderIntro();break;
      case'PLAY':renderPlay();break;
      case'DONE':renderDone();break;
      case'VICTORY':renderVictory();break;
    }
    updateBar();updateNav();
  }

  function updateBar(){
    var ts=state.stars.reduce(function(a,b){return a+b;},0);
    for(var i=1;i<=3;i++){
      var e=document.getElementById('star'+i);
      if(e){e.textContent=ts>=i*5?'★':'☆';ts>=i*5?e.classList.add('earned'):e.classList.remove('earned');}
    }
    var sv=document.getElementById('score-value');
    if(sv)sv.textContent='$'+state.total;
  }

  function updateNav(){
    $nav.innerHTML='';
    for(var i=0;i<5;i++){
      (function(idx){
        var b=$('button','level-btn'+(state.unlocked[idx]?' unlocked':'')+(state.level===idx&&state.screen==='PLAY'?' current':'')+(state.stars[idx]>0?' completed':''),String(idx+1));
        b.addEventListener('click',function(){
          if(state.unlocked[idx]){snd('cl');state.level=idx;resetLevel();go('INTRO');}
        });
        $nav.appendChild(b);
      })(i);
    }
  }

  // ===== TITLE =====
  function renderTitle(){
    state.level=-1;
    var s=$('div','title-screen');
    var m=mascot(100);m.classList.add('title-mascot');s.appendChild(m);
    s.appendChild($('h1','','Outlaw Express'));
    s.appendChild($('p','subtitle','Western Economics Adventure'));
    var pb=$('button','btn btn-primary btn-large','Play');
    pb.addEventListener('click',function(){snd('cl');go('SELECT');});
    s.appendChild(pb);
    if(state.total>0){
      var rb=$('button','btn btn-small','Reset Progress');
      rb.style.cssText='margin-top:12px;background:transparent;color:#8B4513;border:1px solid #8B4513;';
      rb.addEventListener('click',function(){if(confirm('Reset all progress?')){resetAll();go('TITLE');}});
      s.appendChild(rb);
    }
    $area.appendChild(s);
  }

  // ===== SELECT =====
  function renderSelect(){
    var s=$('div','level-select');
    s.appendChild($('h2','','Choose a Level'));
    var g=$('div','level-grid');
    for(var i=0;i<5;i++){
      (function(idx){
        var c=$('div','level-card'+(state.unlocked[idx]?'':' locked'));
        c.addEventListener('click',function(){
          if(state.unlocked[idx]){snd('cl');state.level=idx;resetLevel();go('INTRO');}
        });
        var n=$('div','level-num',String(idx+1));c.appendChild(n);
        c.appendChild($('div','level-icon',LEVEL_ICONS[idx]));
        c.appendChild($('div','level-name',LEVEL_NAMES[idx]));
        var st='';for(var j=0;j<3;j++)st+=j<state.stars[idx]?'★':'☆';
        c.appendChild($('div','level-stars',st));
        c.style.animation='fadeInScale 0.4s ease '+(idx*0.08)+'s both';
        g.appendChild(c);
      })(i);
    }
    s.appendChild(g);
    $area.appendChild(s);
  }

  // ===== INTRO =====
  function renderIntro(){
    var idx=state.level;
    var s=$('div','intro-screen');
    var wanted=$('div','wanted-frame');
    wanted.appendChild($('div','wanted-title','LEVEL '+(idx+1)));
    wanted.appendChild($('h2','',LEVEL_NAMES[idx]));
    var bubble=$('div','speech-bubble');
    bubble.style.cssText='position:relative;left:0;opacity:1;transform:none;margin:15px 0;';
    wanted.appendChild(bubble);
    s.appendChild(wanted);
    var btn=$('button','btn btn-primary btn-large','Let\'s Ride!');
    btn.style.opacity='0';btn.style.transition='opacity 0.3s';
    btn.addEventListener('click',function(){snd('cl');go('PLAY');});
    s.appendChild(btn);
    $area.appendChild(s);
    typeWriter(bubble,INTRO_TEXTS[idx],function(){btn.style.opacity='1';});
  }

  // ===== PLAY ROUTER =====
  function renderPlay(){
    switch(state.level){
      case 0:renderL1();break;
      case 1:renderL2();break;
      case 2:renderL3();break;
      case 3:renderL4();break;
      case 4:renderL5();break;
    }
  }

  // ===== LEVEL 1: BUY LOW SELL HIGH =====
  function renderL1(){
    if(state.phase==='quiz'){renderQuiz(L1_QUIZ,state.qIdx,function(correct){
      if(correct)state.lScore+=13;
      state.qIdx++;
      if(state.qIdx<L1_QUIZ.length&&state.tradeRound<3){state.phase='play';go('PLAY');}
      else{
        var profitScore=Math.max(0,Math.min(60,state.tradeProfits.reduce(function(a,b){return a+b;},0)));
        state.lScore+=profitScore;
        finishLevel(state.lScore,100);
      }
    });return;}

    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','Pacific Railroad Co. Stock'));
    ct.appendChild($('div','round-indicator','Trade '+(state.tradeRound+1)+' of 3'));

    // Stock chart
    var chartBox=$('div','chart-box');
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 350 180');svg.setAttribute('width','350');svg.setAttribute('height','180');
    svg.style.cssText='background:#1B0E00;border-radius:8px;';

    // Grid lines
    for(var gy=30;gy<=150;gy+=30){
      var gl=document.createElementNS('http://www.w3.org/2000/svg','line');
      gl.setAttribute('x1','0');gl.setAttribute('y1',gy);gl.setAttribute('x2','350');gl.setAttribute('y2',gy);
      gl.setAttribute('stroke','#3E2723');gl.setAttribute('stroke-width','0.5');svg.appendChild(gl);
    }

    var polyline=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    polyline.setAttribute('fill','none');polyline.setAttribute('stroke','#DAA520');polyline.setAttribute('stroke-width','2');
    svg.appendChild(polyline);

    // Price label
    var priceTxt=document.createElementNS('http://www.w3.org/2000/svg','text');
    priceTxt.setAttribute('x','340');priceTxt.setAttribute('y','20');
    priceTxt.setAttribute('text-anchor','end');priceTxt.setAttribute('fill','#DAA520');priceTxt.setAttribute('font-size','14');
    priceTxt.setAttribute('font-weight','bold');priceTxt.textContent='$'+state.stockPrice.toFixed(0);
    svg.appendChild(priceTxt);

    chartBox.appendChild(svg);
    ct.appendChild(chartBox);

    // Price display
    var priceDiv=$('div','price-display','$'+state.stockPrice.toFixed(2));
    ct.appendChild(priceDiv);

    // Trade info
    if(state.hasBought){
      var info=$('div','trade-info','Bought at $'+state.buyPrice.toFixed(2)+' | Current: $'+state.stockPrice.toFixed(2));
      var diff=state.stockPrice-state.buyPrice;
      info.style.color=diff>=0?'#4CAF50':'#D32F2F';
      ct.appendChild(info);
    }

    // Buttons
    var btnRow=$('div','btn-row');
    var buyBtn=$('button','btn btn-success btn-large','BUY 📈');
    var sellBtn=$('button','btn btn-danger btn-large','SELL 📉');
    buyBtn.disabled=state.hasBought;
    sellBtn.disabled=!state.hasBought;
    if(state.hasBought){buyBtn.style.opacity='0.4';}else{sellBtn.style.opacity='0.4';}

    buyBtn.addEventListener('click',function(){
      if(state.hasBought)return;
      snd('cl');state.hasBought=true;state.buyPrice=state.stockPrice;
      go('PLAY');
    });
    sellBtn.addEventListener('click',function(){
      if(!state.hasBought)return;
      snd('coin');
      var profit=state.stockPrice-state.buyPrice;
      state.tradeProfits.push(profit);
      state.hasBought=false;state.tradeRound++;

      // Show result briefly
      stopTimers();
      var result=$('div','trade-result');
      result.textContent=(profit>=0?'+':'')+' $'+profit.toFixed(2);
      result.style.color=profit>=0?'#4CAF50':'#D32F2F';
      ct.appendChild(result);

      setTimeout(function(){
        state.phase='quiz';go('PLAY');
      },1200);
    });
    btnRow.appendChild(buyBtn);btnRow.appendChild(sellBtn);
    ct.appendChild(btnRow);

    // Past trades
    if(state.tradeProfits.length>0){
      var hist=$('div','trade-history');
      state.tradeProfits.forEach(function(p,i){
        var t=$('span','trade-tag'+(p>=0?' profit':' loss'),'Trade '+(i+1)+': '+(p>=0?'+$':'-$')+Math.abs(p).toFixed(0));
        hist.appendChild(t);
      });
      ct.appendChild(hist);
    }

    $area.appendChild(ct);

    // Animate stock
    var t=0;
    if(state.stockHistory.length===0){
      for(var i=0;i<20;i++){
        state.stockHistory.push(50+Math.sin(i*0.3)*15+Math.random()*10-5);
      }
      t=20;
    }else{t=state.stockHistory.length;}

    stockInt=setInterval(function(){
      t++;
      state.stockPrice=50+Math.sin(t*0.25)*18+(Math.sin(t*0.7)*8)+Math.random()*8-4;
      state.stockPrice=Math.max(15,Math.min(85,state.stockPrice));
      state.stockHistory.push(state.stockPrice);
      if(state.stockHistory.length>40)state.stockHistory.shift();

      // Update chart
      var pts='';
      state.stockHistory.forEach(function(p,i){
        var x=(i/39)*340+5;
        var y=170-(p-10)*(160/80);
        pts+=x+','+y+' ';
      });
      polyline.setAttribute('points',pts.trim());
      priceTxt.textContent='$'+state.stockPrice.toFixed(0);
      priceDiv.textContent='$'+state.stockPrice.toFixed(2);

      if(state.hasBought){
        var infoEl=ct.querySelector('.trade-info');
        if(infoEl){
          var d=state.stockPrice-state.buyPrice;
          infoEl.textContent='Bought at $'+state.buyPrice.toFixed(2)+' | P/L: '+(d>=0?'+':'')+d.toFixed(2);
          infoEl.style.color=d>=0?'#4CAF50':'#D32F2F';
        }
      }
    },500);
  }

  // ===== LEVEL 2: TRAIN ROBBERY =====
  function renderL2(){
    if(state.phase==='quiz'){
      renderQuiz(L2_QUIZ,state.qIdx,function(correct){
        if(correct)state.lScore+=15;
        state.qIdx++;
        if(state.qIdx<L2_QUIZ.length){go('PLAY');}
        else finishLevel(state.lScore,100);
      });return;
    }
    if(state.phase==='results'){renderL2Results();return;}

    // Generate car items if needed
    if(state.carItems.length===0){
      for(var c=0;c<5;c++){
        var items=[];
        var pool=L2_ITEM_TYPES.slice();
        for(var j=pool.length-1;j>0;j--){var k=Math.floor(Math.random()*(j+1));var tmp=pool[j];pool[j]=pool[k];pool[k]=tmp;}
        items.push(pool[0]);items.push(pool[1]);
        state.carItems.push(items);
      }
    }

    if(state.currentCar>=5){state.phase='results';go('PLAY');return;}

    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','🚂 Train Car '+(state.currentCar+1)+' of 5'));
    ct.appendChild($('div','round-indicator','Inventory: '+state.inventory.length+'/3 items'));

    // Progress
    var pb=$('div','progress-bar');
    var pf=$('div','progress-fill');
    pf.style.width=((state.currentCar/5)*100)+'%';
    pb.appendChild(pf);ct.appendChild(pb);

    // Timer
    var timerBar=$('div','timer-bar');
    var timerFill=$('div','timer-fill');
    timerBar.appendChild(timerFill);ct.appendChild(timerBar);

    // Train car visual
    var carDiv=$('div','train-car');
    var carLabel=$('div','car-label','Car '+(state.currentCar+1));
    carDiv.appendChild(carLabel);

    var itemsDiv=$('div','car-items');
    var currentItems=state.carItems[state.currentCar];
    currentItems.forEach(function(item,idx){
      var itemBtn=$('button','item-btn');
      itemBtn.innerHTML='<span class="item-icon">'+item.icon+'</span><span class="item-name">'+item.name+'</span><span class="item-value">'+(item.value>=0?'+$':'-$')+Math.abs(item.value)+'</span>';
      if(item.value<0)itemBtn.style.borderColor='#D32F2F';

      itemBtn.addEventListener('click',function(){
        if(state.inventory.length>=3){
          showToast(ct,'Inventory full! (3/3)','#D32F2F');return;
        }
        snd(item.value>=0?'coin':'no');
        state.inventory.push(item);
        itemBtn.classList.add('grabbed');
        itemBtn.disabled=true;
        // Update counter
        var ri=ct.querySelector('.round-indicator');
        if(ri)ri.textContent='Inventory: '+state.inventory.length+'/3 items';
      });
      itemsDiv.appendChild(itemBtn);
    });
    carDiv.appendChild(itemsDiv);
    ct.appendChild(carDiv);

    // Next car button
    var nextBtn=$('button','btn btn-primary','Next Car →');
    nextBtn.addEventListener('click',function(){
      snd('cl');stopTimers();state.currentCar++;go('PLAY');
    });
    ct.appendChild(nextBtn);

    // Inventory display
    if(state.inventory.length>0){
      var invDiv=$('div','inventory-display');
      invDiv.appendChild($('div','inv-label','Your Loot:'));
      state.inventory.forEach(function(it){
        invDiv.appendChild($('span','inv-item',it.icon+' '+it.name));
      });
      ct.appendChild(invDiv);
    }

    $area.appendChild(ct);

    // Timer countdown
    var timeLeft=4000;
    timerInt=setInterval(function(){
      timeLeft-=50;
      timerFill.style.width=Math.max(0,(timeLeft/4000)*100)+'%';
      if(timeLeft<=1000)timerFill.style.background='#D32F2F';
      if(timeLeft<=0){
        clearInterval(timerInt);timerInt=null;
        snd('cl');state.currentCar++;go('PLAY');
      }
    },50);
  }

  function renderL2Results(){
    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','Heist Complete!'));

    var totalValue=state.inventory.reduce(function(a,it){return a+it.value;},0);
    state.lScore+=Math.max(0,Math.min(70,Math.round(totalValue/600*70)));

    var invDiv=$('div','results-box');
    invDiv.appendChild($('h4','','Your Loot'));
    state.inventory.forEach(function(it){
      var row=$('div','result-row');
      row.textContent=it.icon+' '+it.name+': '+(it.value>=0?'+$':'-$')+Math.abs(it.value);
      row.style.color=it.value>=0?'#4CAF50':'#D32F2F';
      invDiv.appendChild(row);
    });
    invDiv.appendChild($('div','result-total','Total: $'+totalValue));
    ct.appendChild(invDiv);

    var nextBtn=$('button','btn btn-primary mt-20','Continue');
    nextBtn.addEventListener('click',function(){snd('cl');state.phase='quiz';state.qIdx=0;go('PLAY');});
    ct.appendChild(nextBtn);
    $area.appendChild(ct);
  }

  // ===== LEVEL 3: THE SWINDLE =====
  function renderL3(){
    if(state.phase==='quiz'){
      renderQuiz(L3_QUIZ,state.qIdx,function(correct){
        if(correct)state.lScore+=17;
        state.qIdx++;
        if(state.qIdx<L3_QUIZ.length){go('PLAY');}
        else finishLevel(state.lScore,100);
      });return;
    }
    if(state.phase==='results'){renderL3Results();return;}
    if(state.phase==='running'){renderL3Running();return;}

    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','💰 Invest Your Loot'));
    ct.appendChild($('div','round-indicator','Year '+(state.investRound+1)+' of 3'));

    var remaining=$('div','remaining-funds','Available: $'+state.investTotal);
    remaining.style.cssText='text-align:center;font-size:18px;font-weight:700;color:#DAA520;margin:10px 0;';
    ct.appendChild(remaining);

    var companies=[
      {key:'railroad',name:'Pacific Railroad',risk:'Medium Risk',ret:'~10% return',color:'#4CAF50'},
      {key:'mine',name:'Silver Mine Co.',risk:'High Risk',ret:'25% or -15%',color:'#FF9800'},
      {key:'store',name:'General Store',risk:'Low Risk',ret:'~5% return',color:'#2196F3'}
    ];

    var allocated=state.investments.railroad+state.investments.mine+state.investments.store;

    companies.forEach(function(co){
      var card=$('div','invest-card');
      card.style.borderLeftColor=co.color;
      card.appendChild($('div','invest-name',co.name));
      card.appendChild($('div','invest-risk',co.risk+' • '+co.ret));

      var controls=$('div','invest-controls');
      var minusBtn=$('button','btn btn-small','−$50');
      var amount=$('div','invest-amount','$'+state.investments[co.key]);
      var plusBtn=$('button','btn btn-small','+$50');

      minusBtn.addEventListener('click',function(){
        if(state.investments[co.key]>=50){
          snd('cl');state.investments[co.key]-=50;go('PLAY');
        }
      });
      plusBtn.addEventListener('click',function(){
        var alloc=state.investments.railroad+state.investments.mine+state.investments.store;
        if(alloc+50<=state.investTotal){
          snd('cl');state.investments[co.key]+=50;go('PLAY');
        }else{showToast(ct,'No more funds!','#D32F2F');}
      });

      controls.appendChild(minusBtn);controls.appendChild(amount);controls.appendChild(plusBtn);
      card.appendChild(controls);
      ct.appendChild(card);
    });

    if(allocated>0){
      var investBtn=$('button','btn btn-primary btn-large mt-20','Invest! 💰');
      investBtn.addEventListener('click',function(){snd('coin');state.phase='running';go('PLAY');});
      ct.appendChild(investBtn);
    }

    $area.appendChild(ct);
  }

  function renderL3Running(){
    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','Year '+(state.investRound+1)+' Results'));

    var rr=0.10,mr=Math.random()<0.6?0.25:-0.15,sr=0.05;
    var railReturn=Math.round(state.investments.railroad*rr);
    var mineReturn=Math.round(state.investments.mine*mr);
    var storeReturn=Math.round(state.investments.store*sr);

    var results=[
      {name:'Pacific Railroad',invested:state.investments.railroad,ret:railReturn,rate:rr},
      {name:'Silver Mine',invested:state.investments.mine,ret:mineReturn,rate:mr},
      {name:'General Store',invested:state.investments.store,ret:storeReturn,rate:sr}
    ];

    results.forEach(function(r){
      if(r.invested===0)return;
      var row=$('div','result-row');
      row.innerHTML=r.name+': $'+r.invested+' → <strong style="color:'+(r.ret>=0?'#4CAF50':'#D32F2F')+'">'+(r.ret>=0?'+':'')+r.ret+'</strong>';
      ct.appendChild(row);
    });

    // Apply returns
    state.investments.railroad+=railReturn;
    state.investments.mine+=mineReturn;
    state.investments.store+=storeReturn;

    var newTotal=state.investments.railroad+state.investments.mine+state.investments.store;
    ct.appendChild($('div','result-total','Portfolio: $'+newTotal));

    state.investRound++;
    var nextBtn;
    if(state.investRound<3){
      nextBtn=$('button','btn btn-primary mt-20','Next Year →');
      nextBtn.addEventListener('click',function(){snd('cl');state.phase='running';go('PLAY');});
    }else{
      state.lScore+=Math.max(0,Math.min(50,Math.round(((newTotal-500)/500)*100)));
      nextBtn=$('button','btn btn-primary mt-20','See Results');
      nextBtn.addEventListener('click',function(){snd('cl');state.phase='quiz';state.qIdx=0;go('PLAY');});
    }
    ct.appendChild(nextBtn);
    $area.appendChild(ct);
  }

  function renderL3Results(){}

  // ===== LEVEL 4: BALLOON ESCAPE =====
  function renderL4(){
    if(state.phase==='quiz'){
      renderQuiz(L4_QUIZ,state.qIdx,function(correct){
        if(correct)state.lScore+=15;
        state.qIdx++;
        if(state.qIdx<L4_QUIZ.length){go('PLAY');}
        else{
          state.lScore+=Math.min(40,state.balloonScore);
          state.lScore+=state.balloons*10;
          finishLevel(state.lScore,100);
        }
      });return;
    }
    if(state.phase==='shop'){renderL4Shop();return;}

    var ct=$('div','balloon-arena');
    ct.style.cssText='width:100%;height:100%;position:relative;overflow:hidden;background:linear-gradient(180deg,#0d0d2b 0%,#1a1a3e 40%,#2d1b4e 100%);touch-action:none;';

    // HUD
    var hud=$('div','balloon-hud');
    hud.innerHTML='<span>🎈×'+state.balloons+'</span><span>💰 '+state.coins+'</span>';
    ct.appendChild(hud);

    // Player (Dolores with balloons)
    var player=$('div','balloon-player');
    player.style.left=state.playerX+'px';
    player.style.bottom='100px';

    // Balloons
    var balloonColors=['#7B1FA2','#9C27B0','#AB47BC'];
    for(var b=0;b<state.balloons;b++){
      var bl=$('div','balloon-bubble');
      bl.style.background=balloonColors[b]||'#7B1FA2';
      bl.style.left=(b*20-10)+'px';
      bl.style.animationDelay=(b*0.3)+'s';
      player.appendChild(bl);
    }

    // Character body
    var body=$('div','balloon-char');
    body.textContent='🤠';
    player.appendChild(body);
    ct.appendChild(player);

    $area.appendChild(ct);

    // Touch/swipe controls
    var touchStartX=null;
    ct.addEventListener('touchstart',function(e){
      e.preventDefault();touchStartX=e.touches[0].clientX;
    },{passive:false});
    ct.addEventListener('touchmove',function(e){
      e.preventDefault();
      if(touchStartX===null)return;
      var dx=e.touches[0].clientX-touchStartX;
      touchStartX=e.touches[0].clientX;
      state.playerX=Math.max(20,Math.min(340,state.playerX+dx));
      player.style.left=state.playerX+'px';
    },{passive:false});
    ct.addEventListener('touchend',function(){touchStartX=null;});

    // Mouse fallback
    var mouseDown=false;
    ct.addEventListener('mousedown',function(e){mouseDown=true;touchStartX=e.clientX;});
    ct.addEventListener('mousemove',function(e){
      if(!mouseDown)return;
      var dx=e.clientX-touchStartX;touchStartX=e.clientX;
      state.playerX=Math.max(20,Math.min(340,state.playerX+dx));
      player.style.left=state.playerX+'px';
    });
    ct.addEventListener('mouseup',function(){mouseDown=false;});

    // Game loop
    state.gameActive=true;
    var spawnTimer=0,frameCount=0,sectionFrames=0;
    var speed=2;
    var obstacleEls=[];
    var coinEls=[];

    function spawnObstacle(){
      var obs=$('div','obstacle');
      var x=Math.random()*320+20;
      obs.style.left=x+'px';obs.style.top='-40px';
      obs.style.width='50px';obs.style.height='30px';
      var types=['🦅','🪢','📜','🌵'];
      obs.textContent=types[Math.floor(Math.random()*types.length)];
      ct.appendChild(obs);
      obstacleEls.push({el:obs,x:x,y:-40,w:50,h:30});
    }

    function spawnCoin(){
      var coin=$('div','game-coin');
      var x=Math.random()*320+20;
      coin.style.left=x+'px';coin.style.top='-30px';
      coin.textContent='💰';
      ct.appendChild(coin);
      coinEls.push({el:coin,x:x,y:-30});
    }

    function loop(){
      if(!state.gameActive)return;
      frameCount++;sectionFrames++;
      spawnTimer++;

      if(spawnTimer>90-state.balloonSection*15){
        spawnObstacle();
        if(Math.random()>0.5)spawnCoin();
        spawnTimer=0;
      }

      speed=2+state.balloonSection*0.8;

      // Move obstacles
      for(var i=obstacleEls.length-1;i>=0;i--){
        var o=obstacleEls[i];
        o.y+=speed;o.el.style.top=o.y+'px';
        if(o.y>750){o.el.remove();obstacleEls.splice(i,1);continue;}
        // Collision
        var py=640,px=state.playerX;
        if(Math.abs(o.x-px)<35&&Math.abs(o.y-py)<35){
          state.balloons--;snd('no');
          o.el.remove();obstacleEls.splice(i,1);
          hud.innerHTML='<span>🎈×'+state.balloons+'</span><span>💰 '+state.coins+'</span>';
          // Update balloon visuals
          var bubs=player.querySelectorAll('.balloon-bubble');
          if(bubs.length>state.balloons&&bubs[bubs.length-1])bubs[bubs.length-1].style.display='none';
          if(state.balloons<=0){state.gameActive=false;state.phase='quiz';state.qIdx=0;go('PLAY');return;}
        }
      }

      // Move coins
      for(var j=coinEls.length-1;j>=0;j--){
        var c=coinEls[j];
        c.y+=speed;c.el.style.top=c.y+'px';
        if(c.y>750){c.el.remove();coinEls.splice(j,1);continue;}
        var py2=640,px2=state.playerX;
        if(Math.abs(c.x-px2)<30&&Math.abs(c.y-py2)<30){
          state.coins++;state.balloonScore+=5;snd('coin');
          c.el.remove();coinEls.splice(j,1);
          hud.innerHTML='<span>🎈×'+state.balloons+'</span><span>💰 '+state.coins+'</span>';
        }
      }

      // Section transitions
      if(sectionFrames>300&&state.balloonSection<2){
        state.balloonSection++;sectionFrames=0;
        state.gameActive=false;
        state.phase='shop';
        go('PLAY');return;
      }

      // End game after 3 sections
      if(sectionFrames>300&&state.balloonSection>=2){
        state.gameActive=false;
        state.phase='quiz';state.qIdx=0;
        go('PLAY');return;
      }

      animId=requestAnimationFrame(loop);
    }
    animId=requestAnimationFrame(loop);
  }

  function renderL4Shop(){
    var ct=$('div','level-container');
    ct.style.background='linear-gradient(180deg,#1a1a3e,#2d1b4e)';

    var supply=3-state.balloonSection;
    var price=50*Math.pow(3,state.balloonSection);

    ct.appendChild($('h3','level-title','🏪 Balloon Fuel Shop'));
    ct.appendChild($('div','shop-info','Section '+(state.balloonSection+1)+' complete!'));

    var shopCard=$('div','shop-card');
    shopCard.appendChild($('div','','Fuel cans remaining: '+supply));
    shopCard.appendChild($('div','shop-price','Price: $'+price+' each'));
    if(state.balloonSection>0){
      shopCard.appendChild($('div','price-note','⚠️ Price went up! Supply is running low.'));
    }
    ct.appendChild(shopCard);

    var contBtn=$('button','btn btn-primary btn-large mt-20','Continue Flying →');
    contBtn.addEventListener('click',function(){
      snd('cl');state.phase='play';state.gameActive=true;go('PLAY');
    });
    ct.appendChild(contBtn);
    $area.appendChild(ct);
  }

  // ===== LEVEL 5: RAILROAD TYCOON =====
  function renderL5(){
    if(state.phase==='quiz'){
      renderQuiz(L5_QUIZ,state.qIdx,function(correct){
        if(correct)state.lScore+=12;
        state.qIdx++;
        if(state.qIdx<L5_QUIZ.length){go('PLAY');}
        else finishLevel(state.lScore,100);
      });return;
    }
    if(state.phase==='dashboard'){renderL5Dashboard();return;}

    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','🏗️ Build Your Railroad'));

    var remaining=state.remainingCap-state.allocations.tracks-state.allocations.locos-state.allocations.workers-state.allocations.marketing;
    ct.appendChild($('div','remaining-funds','Capital: $'+remaining+' / $1,000'));

    var categories=[
      {key:'tracks',name:'🛤️ Tracks',desc:'More routes = more revenue'},
      {key:'locos',name:'🚂 Locomotives',desc:'Better capacity & efficiency'},
      {key:'workers',name:'👷 Workers',desc:'Lower operating costs'},
      {key:'marketing',name:'📢 Marketing',desc:'Attract more customers'}
    ];

    categories.forEach(function(cat){
      var card=$('div','alloc-card');
      card.appendChild($('div','alloc-name',cat.name));
      card.appendChild($('div','alloc-desc',cat.desc));

      var controls=$('div','invest-controls');
      var minusBtn=$('button','btn btn-small','−$100');
      var amount=$('div','invest-amount','$'+state.allocations[cat.key]);
      var plusBtn=$('button','btn btn-small','+$100');

      minusBtn.addEventListener('click',function(){
        if(state.allocations[cat.key]>=100){snd('cl');state.allocations[cat.key]-=100;go('PLAY');}
      });
      plusBtn.addEventListener('click',function(){
        var spent=state.allocations.tracks+state.allocations.locos+state.allocations.workers+state.allocations.marketing;
        if(spent+100<=state.remainingCap){snd('cl');state.allocations[cat.key]+=100;go('PLAY');}
        else showToast(ct,'No more capital!','#D32F2F');
      });

      controls.appendChild(minusBtn);controls.appendChild(amount);controls.appendChild(plusBtn);
      card.appendChild(controls);
      ct.appendChild(card);
    });

    var spent=state.allocations.tracks+state.allocations.locos+state.allocations.workers+state.allocations.marketing;
    if(spent>0){
      var buildBtn=$('button','btn btn-primary btn-large mt-20','Build Company! 🏗️');
      buildBtn.addEventListener('click',function(){snd('win');state.phase='dashboard';go('PLAY');});
      ct.appendChild(buildBtn);
    }

    $area.appendChild(ct);
  }

  function renderL5Dashboard(){
    var a=state.allocations;
    var revenue=a.tracks*5+a.marketing*3;
    var costs=Math.max(50,400-a.workers*4);
    var locoBonus=a.locos*2;
    revenue+=locoBonus;
    var profit=revenue-costs;
    var stockPrice=Math.max(1,Math.round(profit*2));
    var dividends=Math.max(0,Math.round(profit*0.3));

    state.lScore+=Math.max(0,Math.min(40,Math.round(profit/5)));

    var ct=$('div','level-container');
    ct.appendChild($('h3','level-title','📊 Company Dashboard'));

    var dashboard=$('div','dashboard');
    var metrics=[
      {label:'Revenue',value:'$'+revenue,color:'#4CAF50'},
      {label:'Costs',value:'$'+costs,color:'#D32F2F'},
      {label:'Profit',value:'$'+profit,color:profit>=0?'#4CAF50':'#D32F2F'},
      {label:'Stock Price',value:'$'+stockPrice,color:'#DAA520'},
      {label:'Dividends',value:'$'+dividends,color:'#2196F3'}
    ];

    metrics.forEach(function(m){
      var row=$('div','dash-metric');
      row.innerHTML='<span class="dash-label">'+m.label+'</span><span class="dash-value" style="color:'+m.color+'">'+m.value+'</span>';
      dashboard.appendChild(row);
    });
    ct.appendChild(dashboard);

    if(profit>0){
      ct.appendChild($('div','dash-msg','🎉 Your railroad is profitable!'));
    }else{
      ct.appendChild($('div','dash-msg','📉 Your railroad is losing money. Adjust your strategy!'));
    }

    var nextBtn=$('button','btn btn-primary btn-large mt-20','Final Exam →');
    nextBtn.addEventListener('click',function(){snd('cl');state.phase='quiz';state.qIdx=0;go('PLAY');});
    ct.appendChild(nextBtn);
    $area.appendChild(ct);
  }

  // ===== GENERIC QUIZ RENDERER =====
  function renderQuiz(questions,idx,callback){
    if(idx>=questions.length){callback(false);return;}
    var q=questions[idx];
    var ct=$('div','level-container');
    ct.appendChild($('div','quiz-label','📝 Question '+(idx+1)+' of '+questions.length));
    var card=$('div','quiz-card');
    card.appendChild($('p','quiz-text',q.text));

    var opts=$('div','mc-options');
    q.opts.forEach(function(opt,i){
      var btn=$('div','mc-option',opt);
      btn.addEventListener('click',function(){
        opts.querySelectorAll('.mc-option').forEach(function(o){o.style.pointerEvents='none';});
        if(i===q.correct){btn.classList.add('correct');snd('ok');}
        else{btn.classList.add('wrong');snd('no');opts.querySelectorAll('.mc-option')[q.correct].classList.add('correct');}
        setTimeout(function(){callback(i===q.correct);},1200);
      });
      opts.appendChild(btn);
    });
    card.appendChild(opts);
    ct.appendChild(card);
    $area.appendChild(ct);
  }

  // ===== TOAST =====
  function showToast(ct,msg,color){
    var t=$('div','toast',msg);
    t.style.background=color||'#D32F2F';
    ct.appendChild(t);
    setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},1500);
  }

  // ===== FINISH LEVEL =====
  function finishLevel(raw,mx){
    var st=calcStars(raw,mx);
    var idx=state.level;
    var norm=Math.round((raw/mx)*100);
    if(norm>state.scores[idx])state.scores[idx]=norm;
    if(st>state.stars[idx])state.stars[idx]=st;
    state.total=state.scores.reduce(function(a,b){return a+b;},0);
    if(st>=1&&idx<4)state.unlocked[idx+1]=true;
    save();go('DONE');
  }

  // ===== DONE =====
  function renderDone(){
    var idx=state.level;
    var st=state.stars[idx];
    var sc=state.scores[idx];

    var ct=$('div','done-screen');
    ct.appendChild($('h2','','Level '+(idx+1)+' Complete!'));

    var sr=$('div','stars-result');
    for(var i=0;i<3;i++){
      sr.appendChild($('span','star-big'+(i<st?' earned':''),i<st?'★':'☆'));
    }
    ct.appendChild(sr);

    ct.appendChild($('p','score-text','$'+sc+' points'));

    var m=mascot(60);m.classList.add('title-mascot');m.style.marginBottom='10px';
    ct.appendChild(m);
    ct.appendChild($('p','feedback-text',feedback(st)));

    var br=$('div','btn-row');
    var rb=$('button','btn btn-small','Retry');
    rb.style.cssText='background:#8B4513;color:white;';
    rb.addEventListener('click',function(){snd('cl');resetLevel();go('INTRO');});
    br.appendChild(rb);

    if(idx<4&&state.unlocked[idx+1]){
      var nb=$('button','btn btn-primary','Next Level →');
      nb.addEventListener('click',function(){snd('cl');state.level=idx+1;resetLevel();go('INTRO');});
      br.appendChild(nb);
    }else if(idx===4){
      var vb=$('button','btn btn-primary','See Diploma 🏆');
      vb.addEventListener('click',function(){snd('win');go('VICTORY');});
      br.appendChild(vb);
    }
    ct.appendChild(br);

    var lb=$('button','btn btn-small','Levels');
    lb.style.cssText='background:transparent;color:#8B4513;border:1px solid #8B4513;margin-top:10px;';
    lb.addEventListener('click',function(){snd('cl');go('SELECT');});
    ct.appendChild(lb);

    if(st===3){snd('win');confetti(ct,40);}
    else if(st>=1)snd('ok');
    $area.appendChild(ct);
  }

  // ===== VICTORY =====
  function renderVictory(){
    var ts=state.stars.reduce(function(a,b){return a+b;},0);
    var ct=$('div','victory-screen');

    var m=mascot(80);m.classList.add('title-mascot');ct.appendChild(m);

    var poster=$('div','wanted-poster');
    poster.appendChild($('div','poster-header','WANTED: NO MORE'));
    poster.appendChild($('h2','','DOLORES'));
    poster.appendChild($('p','poster-sub','PARDONED — Now a Legitimate Railroad Tycoon'));

    var sr=$('div','stars-result');
    for(var i=0;i<ts;i++){sr.appendChild($('span','','★'));}
    sr.style.cssText='color:#DAA520;font-size:18px;text-align:center;';
    poster.appendChild(sr);
    poster.appendChild($('p','poster-score','$'+state.total+' Total'));
    poster.appendChild($('p','',''+ts+' of 15 stars earned'));
    ct.appendChild(poster);

    var br=$('div','btn-row');
    var pb=$('button','btn btn-primary','Play Again');
    pb.addEventListener('click',function(){resetAll();snd('cl');go('TITLE');});
    br.appendChild(pb);
    var lb=$('button','btn btn-small','Levels');
    lb.style.cssText='background:transparent;color:#DAA520;border:1px solid #DAA520;';
    lb.addEventListener('click',function(){snd('cl');go('SELECT');});
    br.appendChild(lb);
    ct.appendChild(br);

    confetti(ct,50);snd('win');
    $area.appendChild(ct);
  }

  // ===== RESPONSIVE =====
  function resize(){
    var w=document.getElementById('game-wrapper');
    if(!w)return;
    var vw=window.innerWidth,vh=window.innerHeight;
    var sw=vw/390,sh=vh/820;
    var s=Math.min(sw,sh,1);
    if(s<1){w.style.transform='scale('+s+')';w.style.transformOrigin='top center';}
    else w.style.transform='';
  }

  // ===== INIT =====
  document.addEventListener('DOMContentLoaded',function(){
    $area=document.getElementById('game-area');
    $nav=document.getElementById('level-nav');
    var mb=document.getElementById('mute-btn');
    if(mb)mb.addEventListener('click',function(){
      state.muted=!state.muted;mb.classList.toggle('muted');
    });
    load();resize();
    window.addEventListener('resize',resize);
    go('TITLE');
  });

})();
