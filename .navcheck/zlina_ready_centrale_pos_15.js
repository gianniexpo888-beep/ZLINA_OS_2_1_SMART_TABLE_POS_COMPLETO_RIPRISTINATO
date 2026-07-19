
document.addEventListener('DOMContentLoaded', function(){
  ['wrBtn','btnBed','btnModus','btnDivers','btnRgKopie','btnDiversSpeisen','btnRabatt','btnKeineRg'].forEach(id=>{
    if(!document.getElementById(id)){
      const stub=document.createElement('div');
      stub.id=id;
      stub.style.display='none';
      document.body.appendChild(stub);
    }
  });
});
