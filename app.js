// GOOGLE SHEETS URL

const API_URL =
"https://script.google.com/macros/s/AKfycbwVBFiUhGSOyx7lF1ZJHq4BYvhJy5cwQNmdEDcLWuRvjTqM1u9roV-IVeEPUMMhgkZk/exec";



let inventory=[];



// LOAD DATA

async function loadInventory(){


let response =
await fetch(API_URL);


inventory =
await response.json();


updateInventory();


}



loadInventory();





// PAGE BUTTONS

function showPage(page){


document
.querySelectorAll(".page")
.forEach(p=>{

p.classList.add("hidden");

});


document
.getElementById(page)
.classList.remove("hidden");


}





// ADD ITEM

async function addItem(){


let name =
prompt("Item name");


let price =
prompt("Price");



let item={


name:name,

price:Number(price),

barcode:"100000"+Date.now(),

stock:0,

category:"Plush"


};



await fetch(API_URL,{

method:"POST",

body:JSON.stringify({

action:"add",

item:item

})

});


loadInventory();


}





// SHOW INVENTORY

function updateInventory(){


let list =
document.getElementById("inventoryList");


list.innerHTML="";



inventory.forEach(item=>{


list.innerHTML += `


<div class="item">


<h2>${item.name}</h2>


<p>
Price: $${item.price}
</p>


<p>
Stock: ${item.stock}
</p>



<button onclick="changeStock('${item.barcode}',1)">
➕
</button>


<button onclick="changeStock('${item.barcode}',-1)">
➖
</button>


<button onclick="deleteItem('${item.barcode}')">
🗑
</button>



</div>


`;



});


updateDashboard();


}






// STOCK CHANGE

async function changeStock(barcode,amount){


await fetch(API_URL,{

method:"POST",

body:JSON.stringify({

action:"stock",

barcode:barcode,

amount:amount

})

});


loadInventory();


}






// DELETE

async function deleteItem(barcode){


await fetch(API_URL,{

method:"POST",

body:JSON.stringify({

action:"delete",

barcode:barcode

})

});


loadInventory();


}






// DASHBOARD

function updateDashboard(){


document.getElementById("totalProducts")
.innerHTML =
inventory.length;



document.getElementById("totalStock")
.innerHTML =
inventory.reduce(
(a,b)=>a+Number(b.stock),0
);



document.getElementById("lowStock")
.innerHTML =
inventory.filter(
(x)=>x.stock<5
).length;



}






// BARCODE CENTER
function makeBarcodes(){

    let box = document.getElementById("barcodeList");

    box.innerHTML = "";


    inventory.forEach((item,index)=>{


        let barcodeID = "barcode" + index;


        box.innerHTML += `

        <div class="item">

            <h3>${item.name}</h3>

            <svg id="${barcodeID}"></svg>

            <p>${item.barcode}</p>

            <button onclick="printBarcode('${barcodeID}')">
                🖨 Print
            </button>

        </div>

        `;


    });



    // Wait for the SVGs to exist, then create barcodes

    setTimeout(()=>{


        inventory.forEach((item,index)=>{


            JsBarcode(
                "#barcode"+index,
                String(item.barcode),
                {
                    format:"CODE128",
                    width:2,
                    height:80,
                    displayValue:true
                }
            );


        });


    },500);



}
// ================================
// CHECKOUT SYSTEM
// ================================


let cart=[];




function searchProducts(){


let text =
document.getElementById("searchBox")
.value.toLowerCase();



let results =
document.getElementById("searchResults");


results.innerHTML="";



inventory
.filter(item =>
item.name.toLowerCase()
.includes(text)
)
.forEach(item=>{


results.innerHTML += `

<div class="item">

<h3>${item.name}</h3>

<p>
$${item.price}
</p>


<button onclick="addToCart('${item.barcode}')">
Add
</button>


</div>

`;



});


}





function addToCart(barcode){


let item =
inventory.find(
x=>x.barcode==barcode
);



let found =
cart.find(
x=>x.barcode==barcode
);



if(found){

found.quantity++;

}

else{


cart.push({

barcode:item.barcode,

name:item.name,

price:Number(item.price),

quantity:1


});


}



updateCart();


}




function updateCart(){


let box =
document.getElementById("cart");


box.innerHTML="";


let total=0;



cart.forEach(item=>{


total +=
item.price *
item.quantity;



box.innerHTML += `


<div class="item">

<h3>${item.name}</h3>

<p>
Quantity: ${item.quantity}
</p>

<button onclick="changeCart('${item.barcode}',1)">
+
</button>


<button onclick="changeCart('${item.barcode}',-1)">
-
</button>


</div>


`;



});



document.getElementById("cartTotal")
.innerHTML =
"Total: $" + total.toFixed(2);



}





function changeCart(barcode,amount){


let item =
cart.find(
x=>x.barcode==barcode
);



item.quantity += amount;



if(item.quantity<=0){

cart =
cart.filter(
x=>x.barcode!=barcode
);

}



updateCart();


}




function clearCart(){

cart=[];

updateCart();

}





async function completeSale(){


for(let item of cart){


await changeStock(

item.barcode,

-item.quantity

);


}



alert("Sale Complete!");



cart=[];

updateCart();


}
// ================================
// CHECKOUT BARCODE SCANNER
// ================================


let checkoutScanning = false;



function startCheckoutScanner(){


if(checkoutScanning) return;


checkoutScanning=true;



Quagga.init({

inputStream:{

type:"LiveStream",

target:
document.querySelector("#checkoutScanner"),

constraints:{

facingMode:"environment"

}

},


decoder:{

readers:[

"code_128_reader"

]

}


},function(error){


if(error){

console.log(error);

return;

}


Quagga.start();


});





Quagga.onDetected(function(result){


let barcode =
result.codeResult.code;



Quagga.stop();


checkoutScanning=false;



addScannedItem(barcode);



});



}





function addScannedItem(barcode){


let item =
inventory.find(
x=>x.barcode==barcode
);



if(!item){

alert(
"Item not found: "+barcode
);

return;

}



let existing =
cart.find(
x=>x.barcode==barcode
);



if(existing){


existing.quantity++;


}

else{


cart.push({

barcode:item.barcode,

name:item.name,

price:Number(item.price),

quantity:1


});


}



updateCart();


}