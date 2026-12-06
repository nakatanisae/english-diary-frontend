export type User = {
    id: number,
    name: string,
    email: string
};

const API_URL = import.meta.env.VITE_API_URL

export async function login(email:string, password:string): Promise<{ token: string; user: User }>{
    const response = await fetch(`${API_URL}/api/v1/login`,{
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({email, password})
    })

    const data = await response.json()

    if(!response.ok){
        throw new Error(data.error)
    }

    return data
}
