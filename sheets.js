const SHEET_ID = '1sIaWqh7WJff1aYUzYR4BmdDgim-9_AXiLgmMuIT5fig';
const API_KEY = 'AIzaSyAkrRJXDqNyVUrcSc1PkMrJrx9Vx0Nwy_4';
const SHEET_NAME = 'Ocenki'; // e.g. 'Sheet1' or 'Entries' etc.
const RANGE = 'A:J'; // we'll adjust this in a moment
const YOUTUBE_API_KEY = 'AIzaSyDO3xL-OBtXwUuBmBSRoYxVzTlwd62DjIc';

async function loadSheetsData() {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${SHEET_NAME}!${RANGE}?key=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  console.log(data); // just to test it works
  return data;
}

const CLIENT_ID = '65135557646-s4q1j7bkhgbcne1vtqpbho7vmg9820e4.apps.googleusercontent.com';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';

let accessToken = null;

function signIn() {
  return new Promise((resolve) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      prompt: 'select_account',
      hint: '',
      callback: (response) => {
        accessToken = response.access_token;
        resolve();
      }
    });
    client.requestAccessToken();
  });
}

async function writeRating(rowIndex, column, value) {
  if (!accessToken) await signIn();

  const range = `${SHEET_NAME}!${column}${rowIndex}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?valueInputOption=RAW`;

  await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      range: range,
      majorDimension: 'ROWS',
      values: [[value]]
    })
  });
}

async function fetchRow(rowIndex) {
  const range = `${SHEET_NAME}!A${rowIndex}:J${rowIndex}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?key=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  return data.values ? data.values[0] : null;
}

async function searchYouTube(artist, title, year) {
  const query = encodeURIComponent(`${artist} ${title} Eurovision ${year}`);
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&key=${YOUTUBE_API_KEY}`;
  
  const response = await fetch(url);
  const data = await response.json();
  
  if (data.items && data.items.length > 0) {
    return data.items[0].id.videoId;
  }
  return null;
}