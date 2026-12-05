// Click-to-enlarge: any <a class="zoom" href="image"> opens the image in a pop-up over the page.
(function(){
  var box=document.createElement('div'); box.className='lightbox'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
  box.innerHTML='<button class="lb-close" aria-label="Close">✕</button><img alt="">';
  var img=box.querySelector('img'), last=null;
  function close(){ box.classList.remove('open'); document.body.style.overflow=''; if(last) last.focus(); }
  box.addEventListener('click',function(e){ if(e.target!==img) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && box.classList.contains('open')) close(); });
  document.addEventListener('DOMContentLoaded',function(){ document.body.appendChild(box); });
  document.addEventListener('click',function(e){
    var a=e.target.closest && e.target.closest('a.zoom'); if(!a) return;
    e.preventDefault(); last=a;
    var i=a.querySelector('img'); img.src=a.getAttribute('href'); img.alt=i?i.alt:'';
    box.classList.add('open'); document.body.style.overflow='hidden'; box.querySelector('.lb-close').focus();
  });
})();
