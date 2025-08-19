import React,{createContext,useEffect,useState} from "react";
export const ProductContext=createContext();

const dummyProducts=[
    {
        _id:1,
        name:"Smartphone X1",
        price:25999,
        image:"/images/smartphone.jpg",
        description:"A powerful smartphone with cutting-edge features.",
    },
    {
        _id:2,
        name:"Stylish T-Shirt",
        price:799,
        image:"/images/tshirt2.jpg",
        description:"Comfortable and trendy cotton T-shirt for daily wear.",
    },
    {
    _id: 3,
    name: "Microwave Oven",
    price: 5499,
    image: "/images/oven.jpg",
    description: "Efficient microwave oven for all your kitchen needs.",
  },
  {
    _id: 4,
    name: "Best-Selling Book",
    price: 299,
    image: "/images/book.png",
    description: "A gripping story that keeps you hooked till the end.",
  },
];

export const ProductProvider=({children})=>{
    const[allProducts,setAllProducts]=useState([]);
    useEffect(()=>{
        const fetchProducts=async()=>{
            try{
                const res=await fetch("http://localhost:5000/api/products");
                if(!res.ok) throw new Error("Failed to fetch");
                const data=await res.json();
                setAllProducts(data);
            }catch(err){
                console.warn("Backend not responding .Using dummy products.");
                setAllProducts(dummyProducts);
            }
        };
        fetchProducts();
    },[]);
    return(
        <ProductContext.Provider value={{allProducts}}>
            {children}
        </ProductContext.Provider>
    );
};