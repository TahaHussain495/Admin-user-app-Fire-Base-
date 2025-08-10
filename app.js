import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore, collection, addDoc , getDocs , deleteDoc, updateDoc, doc, getDoc, } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyCuqkhqPF6RROVz3la1yx6YFUj5tuzZB4M",
  authDomain: "fire-base-project-8ce6a.firebaseapp.com",
  projectId: "fire-base-project-8ce6a",
  storageBucket: "fire-base-project-8ce6a.firebasestorage.app",
  messagingSenderId: "219269635012",
  appId: "1:219269635012:web:ada38a24322c2d33622291",
  measurementId: "G-WGXQL99VQQ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);



let getSbtn = document.querySelector('#sbtn')

if (getSbtn) {


  getSbtn.addEventListener('click', () => {
    let email = document.querySelector('#semail').value.trim()
    let password = document.querySelector('#spass').value.trim()

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        alert(user.email);
        window.location.href = "./login.html";


      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorCode, errorMessage);

      });


  })


}



let getlbtn = document.querySelector('#lbtn')


if (getlbtn) {


  getlbtn.addEventListener('click', () => {

    let email = document.querySelector('#lemail').value.trim()
    let password = document.querySelector('#lpass').value.trim()

    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        alert(`${user.email}login success`);

        window.location.href = "./dashboard.html";

      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        alert(errorCode, errorMessage);

      });


  })


}




let logout = document.querySelector('#logout')

if (logout) {
  logout.addEventListener('click', () => {
    signOut(auth)
    alert('logout')
    window.location.href = './login.html'
  })
}





//ADMIN DASHBOARD 
const getItemDiv = document.getElementById("items");
let currentEditId = null;



// Add 
let addItemBtn = document.getElementById("addItem");
if (addItemBtn) {
  addItemBtn.addEventListener("click", async () => {
    let itemName = document.getElementById("item-name").value;
    let itemPrice = document.getElementById("item-price").value;
    let itemDes = document.getElementById("item-des").value;
    let itemURL = document.getElementById("item-url").value;

    try {
      await addDoc(collection(db, "menu"), {
        itemName,
        itemPrice,
        itemDes,
        itemURL,
      });
      document.getElementById("item-name").value = "";
      document.getElementById("item-price").value = "";
      document.getElementById("item-des").value = "";
      document.getElementById("item-url").value = "";
      bootstrap.Modal.getInstance(document.getElementById("addModal")).hide();
      fetchItems();
    } catch (e) {
      console.error("Error adding item:", e);
    }
  });
}



// Fetch (Admin)
async function fetchItems() {
  if (!getItemDiv) return;
  getItemDiv.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "menu"));
  querySnapshot.forEach((docSnap) => {
    let data = docSnap.data();
    getItemDiv.innerHTML += `
      <div class="card" style="width: 18rem;">
        <img src="${data.itemURL}" class="card-img-top" alt="...">
        <div class="card-body text-center">
          <h5 class="card-title">${data.itemName}</h5>
          <p class="card-text">${data.itemDes}</p>
          <p class="card-text">${data.itemPrice}</p>
          <button onclick='editItem("${docSnap.id}")' class="btn btn-success" data-bs-toggle="modal" data-bs-target="#editModal">Edit</button>
          <button onclick='deleteItem("${docSnap.id}")' class="btn btn-danger mt-2">Delete</button>
        </div>
      </div>
    `;
  });
}



// Delete 
window.deleteItem = async (id) => {
  await deleteDoc(doc(db, "menu", id));
  fetchItems();
};



// Edit 
window.editItem = async (id) => {
  const docRef = doc(db, "menu", id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    currentEditId = id;
    document.getElementById("edit-item-name").value = data.itemName;
    document.getElementById("edit-item-price").value = data.itemPrice;
    document.getElementById("edit-item-des").value = data.itemDes;
    document.getElementById("edit-item-url").value = data.itemURL;
  }
};




// Save Edited Item
let saveChangesBtn = document.getElementById("saveChanges");
if (saveChangesBtn) {
  saveChangesBtn.addEventListener("click", async () => {
    if (!currentEditId) return;
    const updatedName = document.getElementById("edit-item-name").value;
    const updatedPrice = document.getElementById("edit-item-price").value;
    const updatedDes = document.getElementById("edit-item-des").value;
    const updatedURL = document.getElementById("edit-item-url").value;

    await updateDoc(doc(db, "menu", currentEditId), {
      itemName: updatedName,
      itemPrice: updatedPrice,
      itemDes: updatedDes,
      itemURL: updatedURL,
    });

    currentEditId = null;
    bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
    fetchItems();
  });
}



//USER DASHBOARD 
const userItemDiv = document.getElementById("user-items");
const cartCountSpan = document.getElementById("cart-count");

function updateCartCount() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cartCountSpan) {
    cartCountSpan.textContent = cart.length;
  }
}

function addToCart(item) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push(item);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();

  const modalBody = document.getElementById("cart-item-details");
  if (modalBody) {
    modalBody.innerHTML = `
      <div class="card">
        <img src="${item.itemURL}" class="card-img-top" alt="${item.itemName}">
        <div class="card-body text-center">
          <h5 class="card-title">${item.itemName}</h5>
          <p class="card-text">${item.itemDes}</p>
          <p class="card-text fw-bold">${item.itemPrice}</p>
        </div>
      </div>
    `;
    const cartModal = new bootstrap.Modal(document.getElementById("cartModal"));
    cartModal.show();
  }
}


async function fetchItemsForUser() {
  if (!userItemDiv) return;
  userItemDiv.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "menu"));
  querySnapshot.forEach((docSnap) => {
    let data = docSnap.data();
    let itemObj = {
      id: docSnap.id,
      ...data
    };
    userItemDiv.innerHTML += `
      <div class="card" style="width: 18rem;">
        <img src="${data.itemURL}" class="card-img-top" alt="...">
        <div class="card-body text-center">
          <h5 class="card-title">${data.itemName}</h5>
          <p class="card-text">${data.itemDes}</p>
          <p class="card-text">${data.itemPrice}</p>
          <button class="btn btn-primary" onclick='addToCart(${JSON.stringify(itemObj)})'>Add to Cart</button>
        </div>
      </div>
    `;
  });
  updateCartCount(); 
}

if (getItemDiv) {
  fetchItems();
} else if (userItemDiv) {
  window.addToCart = addToCart;
  fetchItemsForUser();
}


























