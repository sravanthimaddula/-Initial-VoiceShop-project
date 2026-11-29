
let cart = [];
let total = 0;

const products = {
    rice: 60,
    sugar: 45,
    milk: 30,
    tomato: 40,
    "wheat flour": 50
};

function addProduct(name, price) {

    cart.push({ name: name, price: price });
    total += price;

    showCart();
}

function showCart() {

    let output = "";

    cart.forEach(function(item) {
        output += "<p>" + item.name +
                  " - ₹" + item.price + "</p>";
    });

    document.getElementById("cart").innerHTML =
        output || "No products added";

    document.getElementById("total").innerText =
        "Total: ₹" + total;
}

function generateBill() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    alert("Your total bill is ₹" + total);

    cart = [];
    total = 0;

    showCart();
}

function addCustomProduct() {

    let name = document.getElementById("customName").value.trim();
    let price = Number(document.getElementById("customPrice").value);
    let unit = document.getElementById("customUnit").value;

    if (name === "" || !Number.isFinite(price) || price <= 0) {
        alert("Enter a valid product name and price.");
        return;
    }

    let product = document.createElement("div");
    product.className = "product";

    let heading = document.createElement("h3");
    heading.textContent = name;

    let priceText = document.createElement("p");
    priceText.textContent = "₹" + price + " / " + unit;

    let button = document.createElement("button");
    button.textContent = "Add to Cart";

    button.onclick = function() {
        addProduct(name, price);
    };

    product.appendChild(heading);
    product.appendChild(priceText);
    product.appendChild(button);

    document.getElementById("customProducts").appendChild(product);

    document.getElementById("customName").value = "";
    document.getElementById("customPrice").value = "";
}

async function startVoice() {

    const result = document.getElementById("result");
    const status = document.getElementById("voiceStatus");

    try {

        await fetch("/start-listening");

        result.innerText = "Listening... Say a grocery product.";
        status.innerText = "Offline voice active";

        const endTime = Date.now() + 8000;

        while (Date.now() < endTime) {

            await new Promise(resolve => setTimeout(resolve, 500));

            const response = await fetch("/voice-result");
            const data = await response.json();

            if (data.text) {

                const spoken = data.text.toLowerCase().trim();

                result.innerText = "You said: " + data.text;

                if (products[spoken] !== undefined) {

                    let name = spoken.charAt(0).toUpperCase()
                             + spoken.slice(1);

                    addProduct(name, products[spoken]);

                    status.innerText = "Product added to cart";

                } else {

                    status.innerText = "No matching grocery product found";
                }

                await fetch("/stop-listening");
                return;
            }
        }

        await fetch("/stop-listening");

        status.innerText = "No speech detected. Try again.";

    } catch (error) {

        await fetch("/stop-listening");

        status.innerText = "Voice connection error";
        result.innerText = error.message;
    }
}
