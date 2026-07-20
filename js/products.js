/* ==========================================================
   VELVET VOGUE — PRODUCT DATA
========================================================== */

"use strict";

const products = [
    {
        id: 1,
        name: "Midnight Tailored Blazer",
        category: "Women",
        brand: "Velvet Vogue",
        price: 18990,
        oldPrice: 22990,
        badge: "New",
        rating: 4.9,
        reviews: 84,
        image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=85",
        description: "A sharply tailored blazer with a refined silhouette for confident modern dressing."
    },
    {
        id: 2,
        name: "Ivory Satin Evening Dress",
        category: "Women",
        brand: "Velvet Vogue",
        price: 21990,
        oldPrice: 25990,
        badge: "New",
        rating: 4.8,
        reviews: 67,
        image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85",
        description: "An elegant satin dress designed with fluid movement and understated luxury."
    },
    {
        id: 3,
        name: "Sandstone Linen Shirt",
        category: "Men",
        brand: "Velvet Vogue",
        price: 8950,
        oldPrice: 10950,
        badge: "New",
        rating: 4.8,
        reviews: 126,
        image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85",
        description: "A breathable premium linen shirt created for effortless warm-weather style."
    },
    {
        id: 4,
        name: "Structured City Overshirt",
        category: "Men",
        brand: "Velvet Vogue",
        price: 10950,
        oldPrice: 12950,
        badge: "New",
        rating: 4.7,
        reviews: 93,
        image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=85",
        description: "A clean structured overshirt that transitions easily between smart and casual looks."
    },
    {
        id: 5,
        name: "Noir Minimal Dress",
        category: "Women",
        brand: "Velvet Vogue",
        price: 14950,
        oldPrice: 17950,
        badge: "Best Seller",
        rating: 4.9,
        reviews: 188,
        image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=85",
        description: "A timeless black dress with a minimal silhouette and beautifully balanced proportions."
    },
    {
        id: 6,
        name: "Heritage Leather Handbag",
        category: "Accessories",
        brand: "Velvet Vogue",
        price: 13950,
        oldPrice: 16950,
        badge: "Best Seller",
        rating: 4.9,
        reviews: 156,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
        description: "A polished everyday handbag with timeless lines and practical interior space."
    },
    {
        id: 7,
        name: "Classic Automatic Watch",
        category: "Accessories",
        brand: "Velvet Vogue",
        price: 18950,
        oldPrice: 21950,
        badge: "Best Seller",
        rating: 5.0,
        reviews: 98,
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=85",
        description: "A minimalist stainless-steel watch made to complement both formal and casual wardrobes."
    },
    {
        id: 8,
        name: "Relaxed Premium Hoodie",
        category: "Men",
        brand: "Velvet Vogue",
        price: 9950,
        oldPrice: 11950,
        badge: "Popular",
        rating: 4.9,
        reviews: 173,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",
        description: "A heavyweight cotton hoodie combining relaxed comfort with a refined finish."
    },
    {
        id: 9,
        name: "Soft Tailored Trousers",
        category: "Women",
        brand: "Velvet Vogue",
        price: 11950,
        oldPrice: 13950,
        badge: "Popular",
        rating: 4.8,
        reviews: 111,
        image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
        description: "Versatile tailored trousers with a comfortable waist and an elegant straight-leg shape."
    },
    {
        id: 10,
        name: "Essential White Shirt",
        category: "Men",
        brand: "Velvet Vogue",
        price: 7950,
        oldPrice: 9450,
        badge: "Popular",
        rating: 4.9,
        reviews: 205,
        image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85",
        description: "A crisp cotton shirt with a modern cut and clean detailing for everyday versatility."
    },
    {
        id: 11,
        name: "Sculpted Leather Tote",
        category: "Accessories",
        brand: "Velvet Vogue",
        price: 15950,
        oldPrice: 18950,
        badge: "Limited",
        rating: 4.8,
        reviews: 72,
        image: "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=85",
        description: "A structured tote with a spacious interior, clean hardware and a premium finish."
    },
    {
        id: 12,
        name: "Modern Leather Sneakers",
        category: "Accessories",
        brand: "Velvet Vogue",
        price: 12950,
        oldPrice: 14950,
        badge: "Sale",
        rating: 4.7,
        reviews: 89,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
        description: "Clean low-profile sneakers made for comfortable daily wear and modern styling."
    }
];


/* Product option metadata used by Quick View, Product, Cart and Checkout. */
const VV_OPTION_PRESETS = {
  Women: { sizes: ["XS", "S", "M", "L", "XL"], colors: [
    { name: "Black", value: "#171717" }, { name: "Ivory", value: "#eee7db" }, { name: "Teal", value: "#1f7774" }
  ]},
  Men: { sizes: ["S", "M", "L", "XL", "XXL"], colors: [
    { name: "Navy", value: "#142b3a" }, { name: "Sand", value: "#cbb99c" }, { name: "Black", value: "#171717" }
  ]},
  Accessories: { sizes: ["One Size"], colors: [
    { name: "Black", value: "#171717" }, { name: "Tan", value: "#a16d45" }, { name: "Teal", value: "#1f7774" }
  ]}
};
products.forEach((product) => {
  const preset = VV_OPTION_PRESETS[product.category] || VV_OPTION_PRESETS.Accessories;
  product.sizes = product.sizes || [...preset.sizes];
  product.colors = product.colors || preset.colors.map((color) => ({ ...color }));
  product.material = product.material || (product.category === "Accessories" ? "Premium mixed materials" : "Premium cotton blend");
  product.care = product.care || (product.category === "Accessories" ? "Wipe clean with a soft dry cloth." : "Gentle cold wash. Do not bleach. Cool iron if needed.");
});


/* Hide catalogue products removed from the admin dashboard. */
try {
  const removedProductIds = JSON.parse(localStorage.getItem("velvet-vogue-deleted-products") || "[]").map(String);
  for (let index = products.length - 1; index >= 0; index -= 1) {
    if (removedProductIds.includes(String(products[index].id))) products.splice(index, 1);
  }
} catch (error) { console.warn("Could not read removed products.", error); }
