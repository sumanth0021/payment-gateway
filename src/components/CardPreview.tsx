import "./CardPreview.css";
import { detectCardType } from "../utils/cardUtils";


interface cardPreviewProps{
    cardHolder : string;
    cardNumber : string;
    expiry : string;
}

function CardPreview({cardHolder, cardNumber, expiry}: cardPreviewProps) {

    const cardType = detectCardType(cardNumber);
    return(
        <div className="card-preview">

            <div className="card-top">
                <div className="card-chip"></div>
                <span>{cardType == "unknown" ? "CARD" : cardType.toUpperCase()}</span>
            </div>

            <div className="card-number">
                {cardNumber || "---- ---- ---- ----"}            
            </div>

            <div className="card-bottom">
                <div>
                    <small>CARDHOLDER</small>
                    <p>{cardHolder || "YOUR NAME"} </p>
                </div>

                <div>
                    <small>EXPIRES</small>
                    <p>{expiry || "MM/YY"}</p>
                </div>
            </div>

        </div>
    );
}

export default CardPreview;