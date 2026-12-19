const preventDefault = (event: Event) => event.preventDefault();

document.addEventListener("contextmenu", preventDefault);
document.addEventListener("dragstart", preventDefault);
document.addEventListener("selectstart", preventDefault);
document.addEventListener("copy", preventDefault);
document.addEventListener("cut", preventDefault);