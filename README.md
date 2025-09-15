# image moderation api

this is a simple nodejs api to check images for moderation using google gemini ai it supports base64 image input and returns either allowed or disallowed

you can try it on https://cmod-5ok0.onrender.com for testing

---

## requirements

- nodejs 18+  
- npm or yarn  
- google gemini api key  

---

## installation

1. clone the repo  

```bash
git clone https://github.com/coqs/cmod.git
cd <your project folder>
```

2. install dependencies
```bash
npm install
```

3. running the api
```bash
node main.js
```

# the api will run on http://localhost:3125
api endpoint </br>
POST /check </br>

# check if an image is allowed 

request body json </br>
```
{
  "ib64": "<base64encodedimage>",
  "gak": "<google gemini api key>"
}
```

# response

200 ok -> allowed </br>

400 bad request -> disallowed </br>
