import type {CardType} from "../types/payment";

export function detectCardType(value:string): CardType{
    const digit = value.replace(/\D/g, "");

    const check = digit.slice(0,2);

    const firsttwodigit = digit.slice(0,2);
    const firstfourdigit = digit.slice(0,4);
     
    if (check.startsWith("4")){
        return "visa";
    }
    if (check.startsWith("37") || check.startsWith("34")){ 
        return "amex";
    }

    if (firsttwodigit >= "51" && firsttwodigit <= "55" || (firstfourdigit >= "2221" && firstfourdigit <= "2720")){ 
        return "mastercard";
    }

    return "unknown";
}