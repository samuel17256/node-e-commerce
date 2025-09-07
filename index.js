const fs = require("fs");
const readline = require("readline");
const userData = require("./user.json");
const productsData = require("./products.json");
const ordersData = require("./orders.json");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let isLogIn = false;
let isAdmin = false;

const adminCredentials = {
  username: "luka",
  email: "luka@gmail.com",
  password: "luka123",
};

function shopClient() {
  console.log("\nWelcome to the E-Commerce Shop!");
  if (!isLogIn && !isAdmin) {
    if (userData.users.length === 0) {
      console.log("1. Register a user");
    } else {
      console.log("1. Login as user");
    }
    console.log("2. Login as Admin");
    displayProducts();
    rl.question("\nchoose an option to proceed: ", (choice) => {
      if (userData.users.length === 0 && choice === "1") {
        registerUser();
      } else if (userData.users.length > 0 && choice === "1") {
        loginUser();
      } else if (choice === "2") {
        loginAdmin();
      } else {
        console.log("please enter a valid option..");
        shopClient();
      }
    });
  } else if (isAdmin) {
    console.log("1. Add products");
    console.log("2. Edit products");
    console.log("3. See all orders");
    console.log("4. Process order");
    console.log("5. Logout");
    displayProducts();

    rl.question("\nchoose an option to proceed:", (choice) => {
      switch (choice) {
        case "1":
          addProduct();
          break;
        case "2":
          editProducts();
          break;
        case "3":
          seeAllOrders();
          break;
        case "4":
          adminProcessOrders();
          break;
        case "5":
          logout();
          break;
        default:
          console.log("invalid option chose from 1 to 5");
          shopClient();
      }
    });
  } else if (isLogIn) {
    console.log("1. See a single product");
    console.log("2. Buy a product");
    console.log("3. See Product bought");
    console.log("4. Search for Order");
    console.log("5. Logout");
    displayProducts();
    rl.question("\nchose an option to proceed:", (choice) => {
      switch (choice) {
        case "1":
          productDetails();
          break;
        case "2":
          buyProduct();
          break;
        case "3":
          productBought();
          break;
        case "4":
          searchOrder();
          break;
        case "5":
          logout();
          break;
        default:
          console.log("Invalid option choose from 1 to 5");
          shopClient();
      }
    });
  }
}

shopClient();

function registerUser() {
  rl.question("Enter a username: ", (username) => {
    rl.question("Enter your email: ", (email) => {
      rl.question("Enter a password: ", (password) => {
        if (username.length !== 6 || /\s/.test(username)) {
          console.log(
            "username must be 6 character long and contain no spaces"
          );
          return registerUser();
        }
        if (!email.includes("@") || !email.includes(".")) {
          console.log("Email must includes ('@' and '.').");
          return registerUser();
        }
        if (
          password.length < 6 ||
          !/[A-Za-z]/.test(password) ||
          !/[0-9]/.test(password) ||
          /\s/.test(password)
        ) {
          console.log(
            "Password must be at least 6 characters, contain letters & numbers, and have no spaces."
          );
          return registerUser();
        }
        const userExists = userData.users.find(
          (user) => user.username === username
        );
        if (userExists) {
          console.log("Username already exists. Please try a different one.");
          return registerUser();
        }
        const emailExists = userData.users.find((user) => user.email === email);
        if (emailExists) {
          console.log("Email already exists try logging instead");
          return shopClient();
        }
        const newUser = {
          id: userData.users.length + 1,
          username,
          email,
          password,
        };
        userData.users.push(newUser);
        fs.writeFileSync("user.json", JSON.stringify(userData, null, 2));
        console.log("Registration successful! You can now log in.");
        shopClient();
      });
    });
  });
}

function loginUser() {
  rl.question("Enter your username: ", (username) => {
    rl.question("Enter your password: ", (password) => {
      if (!username || !password) {
        console.log("invalid Username and password, it cannnot be empty");
        return loginUser();
      }
      const user = userData.users.find(
        (user) => user.username === username && user.password === password
      );
      if (user) {
        isLogIn = true;
        console.log(`Login successful! Welcome back, ${username}.`);
        return shopClient();
      } else {
        console.log("Invalid credentials. Please try again.");
        return loginUser();
      }
    });
  });
}

function loginAdmin() {
  rl.question("Enter admin email: ", (email) => {
    rl.question("Enter admin password: ", (password) => {
      if (
        email === adminCredentials.email &&
        password === adminCredentials.password
      ) {
        isAdmin = true;
        console.log("Admin login successful...");
      } else {
        console.log("Invalid admin credentials.");
      }
      shopClient();
    });
  });
}

function logout() {
  isAdmin = false;
  isLogIn = false;
  console.log("You have logout successfully");
  shopClient();
}

function displayProducts() {
  console.log("\nAvailable Products:");
  productsData.products.forEach((product) => {
    console.log(`Name: ${product.name},| Price: ${product.price}`);
  });
}

function productDetails() {
  rl.question("\nEnter a product id to see details:", (id) => {
    const product = productsData.products.find((p) => p.pId === id);
    if (!product) {
      console.log("product not found...");
      return shopClient();
    }
    console.log("\nproduct details");
    console.log(
      `Name: ${product.name} | Description : ${product.description} | Price : ${product.price}`
    );
    return shopClient();
  });
}

function addProduct() {
  rl.question("Enter product name: ", (name) => {
    name = name.trim();
    if (!name) {
      console.log("product name cannot be empty");
      return addProduct();
    }
    rl.question("Enter product description:", (description) => {
      description = description.trim();
      if (!description) {
        console.log("Product description cannot be empty");
        return addProduct();
      }
      rl.question("Enter product price:", (price) => {
        if (!price || isNaN(price) || parseFloat(price) <= 0) {
          console.log("enter a vlaid product price and must be greater than 0");
          return addProduct();
        }
        const newProduct = {
          prid: (productsData.products.length + 1).toString(),
          name,
          description,
          price: parseFloat(price),
        };
        productsData.products.push(newProduct);
        fs.writeFileSync(
          "products.json",
          JSON.stringify(productsData, null, 2)
        );
        console.log("Product added successfully");
        shopClient();
      });
    });
  });
}

function editProducts() {
  rl.question("Enter product id to edit:", (id) => {
    const product = productsData.products.find((pr) => pr.pId === id);

    if (!product) {
      console.log("Product not found ..");
      return shopClient();
    }

    console.log(`Product to be edit: ${product.name}`);

    rl.question("Enter new product name: ", (newName) => {
      rl.question("Enter new product description: ", (newDescription) => {
        rl.question("Enter new product price:", (newPrice) => {
          if (newName.trim()) {
            product.name = newName.trim();
          }
          if (newDescription.trim()) {
            product.description = newDescription.trim();
          }
          if (newPrice.trim() || isNaN(newPrice) || parseFloat(newPrice) > 0) {
            product.price = parseFloat(newPrice);
          }

          fs.writeFileSync(
            "products.json",
            JSON.stringify(productsData, null, 2)
          );
          console.log("Product updated successfully!");
          shopClient();
        });
      });
    });
  });
}

function buyProduct() {
  rl.question("\nEnter product Id to buy: ", (productId) => {
    const product = productsData.products.find((p) => p.pId === productId);
    if (!product) {
      console.log("Product not found ...");
      return shopClient();
    }

    rl.question("\nEnter your user name to buy a product:", (userName) => {
      const user = userData.users.find((u) => u.username === userName);
      if (!user) {
        console.log("user not found ....");
        return shopClient();
      }
      const newOrder = {
        orderId: (ordersData.orders.length + 1).toString(),
        userId: user.id,
        productId: product.pId,
        productName: product.name,
        productPrice: product.price,
        status: "pending",
      };
      ordersData.orders.push(newOrder);
      fs.writeFileSync("orders.json", JSON.stringify(ordersData, null, 2));
      console.log(`Order place successfully for ${product.name}..`);
      shopClient();
    });
  });
}

function seeAllOrders() {
  console.log("\nOrder products");
  ordersData.orders.forEach((o) => {
    console.log(
      `Name: ${o.productName} | Price: ${o.productPrice} | Status: ${o.status}`
    );
  });
  shopClient();
}

function productBought() {
  console.log("\n This products has been approved to buy");
  //   const product = ordersData.orders.find((p) => p.status === "approved");

  //   if (!product) {
  //     console.log("no product found");
  //     shopClient();
  //   }
  ordersData.orders.forEach((p) => {
    console.log(`Name: ${p.productName} | price: ${p.productPrice}`);
  });
  shopClient();
}

function processOrders(orderId, newStatus) {
  return new Promise((resolve, reject) => {
    const order = ordersData.orders.find((o) => o.orderId === orderId);
    if (!order) {
      return reject("order not found ...");
    }
    if (order.status !== "pending") {
      return reject(`Order is already ${order.status}`);
    }
    if (newStatus !== "approved" && newStatus !== "rejected") {
      return reject("Order status must be approved or rejected");
    }
    order.status = newStatus;
    fs.writeFileSync("orders.json", JSON.stringify(ordersData, null, 2));
    resolve(`Order ${orderId} has been ${newStatus}`);
  });
}

function adminProcessOrders() {
  console.log("\n Pending Orders:");

  const pendingOrders = ordersData.orders.filter((o) => o.status === "pending");

  if (pendingOrders.length === 0) {
    console.log("No pending orders..");
    return shopClient();
  }

  pendingOrders.forEach((o) => {
    console.log(
      `Name: ${o.productName} | Price:${o.productPrice} | Status: ${o.status}`
    );
  });

  rl.question("Enter order ID to process the Order: ", (oId) => {
    rl.question("Approved or Reject? (a/r):", (choice) => {
      let newStat;
      if (choice.toLowerCase() === "a") {
        newStat = "approved";
      } else if (choice.toLowerCase() === "r") {
        newStat = "rejected";
      }

      processOrders(oId, newStat)
        .then((message) => {
          console.log(message);
          shopClient();
        })
        .catch((error) => {
          console.log(error);
          shopClient();
        });
    });
  });
}

function searchOrder() {
  rl.question("Enter a product name to search:", (name) => {
    const searcResult = ordersData.orders.filter((o) => o.productName.toLowerCase() === name.toLowerCase());

    if (searcResult.length === 0) {
      console.log("Order not found");
    } else {
      searcResult.forEach((o) => {
        console.log(
          `Name: ${o.productName} | Price : ${o.productPrice} | Status: ${o.status}`
        );
      });
    }
    shopClient();
  });
}
