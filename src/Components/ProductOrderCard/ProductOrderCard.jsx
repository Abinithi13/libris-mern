import "./ProductOrderCard.css"

function ProductOrderCard({productDetails})
{
    // Backend returns order objects with an items array. 
    // This component seems to be designed to show ONE item at a time.
    // The Orders.jsx page maps through userOrders and then items? 
    // Let's check Orders.jsx again.
    
    // Actually, I'll update ProductOrderCard to be more robust.
    const {
        book,
        quantity,
        _id
    } = productDetails;
    
    const bookData = book || {};

    return (
        <div className="card-basic-horizontal">
            <img className="cart-item-book-img" src={bookData.imgSrc || bookData.coverImage} alt={bookData.imgAlt || bookData.title}/>
            <div id="cart-item-detail" className="card-item-details">

                <h4 id="item-title">{bookData.bookName || bookData.title}</h4>
                <p className="item-author">By &nbsp;{bookData.author}</p>
    
                <div className="item-cart-quantity">
                    <p className="cart-quantity-para">Quantity : &nbsp;&nbsp;</p>
                    <p>
                        {quantity}
                    </p>
                </div>

                <p className="order-id">Order Item ID: {_id}</p>
    
                <div className="cart-horizontal-card-btns card-button">
                    <button 
                        className="solid-primary-btn"
                        onClick={() => alert("Cancellation coming soon")}
                    >
                        Track Order
                    </button>
                </div>
            </div>
        </div>
    )
}

export { ProductOrderCard }
