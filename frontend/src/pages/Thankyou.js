import React from "react";
import {Link} from "react-router-dom";
import "./Thankyou.css";
const Thankyou=()=>{
    return(
        <div className="thank-you-container">
            <h2>Thank You for Your Order!</h2>
            <p> Your order has been successfully placed.We will contact you soon.</p>
            <Link to ="/" className="back-home-btn">Back to Home</Link>
        </div>
    );
};

export default Thankyou;