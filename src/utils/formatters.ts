export function formatCardNumber(value: string): string{

const formatted = value.replace(/\D/g, "");

const result = formatted.slice(0, 16);

let output = "";

for (let i = 0; i< result.length; i++){
    if (i >0 && i % 4 === 0){
        output += " ";
    }
    output += result[i];
}


    return output;
}

export function formatExpiryDate(value : string): string{

    const formatted = value.replace(/\D/g, "");

    const result = formatted.slice(0, 4);

    let output = "";

    for (let i=0; i<result.length; i++){
        if (i === 2){
            output += "/";
        }
        output += result[i];
    }

    return output;
}

export function formatCvv(value: string): string{
    const formatted = value.replace(/\D/g, "");

    const result = formatted.slice(0, 4);

    return result;
}