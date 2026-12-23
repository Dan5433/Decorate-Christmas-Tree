const firebaseConfig = {
  apiKey: "AIzaSyC0vjB1aimsz___4AwlL9ts9I6TEQOdAZ0",
  authDomain: "decor-christmas-tree.firebaseapp.com",
  databaseURL: "https://decor-christmas-tree-default-rtdb.firebaseio.com",
  projectId: "decor-christmas-tree",
  storageBucket: "decor-christmas-tree.firebasestorage.app",
  messagingSenderId: "928718507821",
  appId: "1:928718507821:web:04572160dd63b6d4c08da4",
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("ornaments");

const tree = document.getElementById("tree");
const placingPreview = document.getElementById("placingPreview");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const placeButton = document.getElementById("placeButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readOrnament = document.getElementById("readOrnament");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let previewCycleIntervalId = null;
let previewImage = 0;
let tapX = 0;
let tapY = 0;
let ornamentCount = 0;
let placing = false;

function showOrnament(ornament) {
  const image = document.createElement("img");
  image.src = ornament.picture;
  image.className = "ornament";
  image.style.left = ornament.x + "%";
  image.style.top = ornament.y + "%";

  image.addEventListener("click", function () {
    readOrnament.src = ornament.picture;
    readMessage.textContent = ornament.message;
    readName.textContent = "From " + ornament.name;
    readBox.showModal();
  });

  tree.appendChild(image);

  ornamentCount++;
  count.textContent = "Ornaments: " + ornamentCount;
}

notebook.on("child_added", function (snapshot) {
  showOrnament(snapshot.val());
});

hangButton.addEventListener("click", function () {
  placing = true;
  tree.classList.add("placing");
  hint.innerHTML = "<b>Tap</b> where you want your ornament to be!";
  hangButton.hidden = true;
  cancelButton.hidden = false;

  if(!isTouchDevice())
    placingPreview.hidden = false;
});

function cyclePreview() {
  switch (previewImage) {
    case 0:
      placingPreview.src = "images/ornaments/circle.png";
      break;
    case 1:
      placingPreview.src = "images/ornaments/star.png";
      break;
    case 2:
      placingPreview.src = "images/ornaments/icicle.png";
      break;
  }

  if (previewImage < 2) previewImage++;
  else previewImage = 0;
}

function stopPlacing() {
  placing = false;
  tree.classList.remove("placing");
  hint.innerHTML = "<b>Tap</b> on them!";
  placingPreview.hidden = true;
  placeButton.hidden = true;
  hangButton.hidden = false;
  cancelButton.hidden = true;

  placingPreview.src = "images/ornaments/circle.png";
  previewImage = 0;
  clearInterval(previewCycleIntervalId);
  previewCycleIntervalId = null;
}

cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("mousemove", function (event) {
  if (!placing) return;

  if (previewCycleIntervalId === null)
    previewCycleIntervalId = setInterval(cyclePreview, 800);

  const box = tree.getBoundingClientRect();
  x = Math.round(((event.clientX - box.left) / box.width) * 100);
  y = Math.round(((event.clientY - box.top) / box.height) * 100);

  placingPreview.style.left = x + "%";
  placingPreview.style.top = y + "%";
});

tree.addEventListener("click", function (event) {
  if (!placing) return;
  if (isTouchDevice()) {
    placeButton.hidden = false;
    placingPreview.hidden = false;
    return;
  }

  const box = tree.getBoundingClientRect();
  tapX = Math.round(((event.clientX - box.left) / box.width) * 100);
  tapY = Math.round(((event.clientY - box.top) / box.height) * 100);

  stopPlacing();
  writeBox.showModal();
});

placeButton.addEventListener("click", function () {
  tapX = Number(placingPreview.style.left.slice(0, -1));
  tapY = Number(placingPreview.style.top.slice(0, -1));

  stopPlacing();
  writeBox.showModal();
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const picture = form.querySelector("input[name='ornament']:checked").value;

  const ornament = {
    name: nameInput.value.trim(),
    message: messageInput.value.trim(),
    picture: picture,
    x: tapX,
    y: tapY,
  };
  notebook.push(ornament);

  messageInput.value = "";
  writeBox.close();
});

formCancel.addEventListener("click", function () {
  writeBox.close();
});

closeButton.addEventListener("click", function () {
  readBox.close();
});

function isTouchDevice() {
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0
  );
}
