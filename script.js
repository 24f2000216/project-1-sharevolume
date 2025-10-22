async function fetchData(cik) {
    const url = `https://data.sec.gov/api/xbrl/companyconcept/CIK${cik}/dei/EntityCommonStockSharesOutstanding.json`;
    const options = { headers: { 'User-Agent': 'Caterpillar Inc. Web App' } };
    try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Fetch error:', error);
        alert('Failed to fetch data. Please try again later.');
    }
}

function processSharesData(data) {
    const entityName = data.entityName;
    const shares = data.units.shares.filter(entry => entry.fy > '2020' && !isNaN(entry.val));
    const max = shares.reduce((prev, current) => (prev.val > current.val) ? prev : current);
    const min = shares.reduce((prev, current) => (prev.val < current.val) ? prev : current);
    return { entityName, max, min };
}

function updateUI(data) {
    document.title = data.entityName;
    document.getElementById('share-entity-name').innerText = data.entityName;
    document.getElementById('share-max-value').innerText = data.max.val;
    document.getElementById('share-max-fy').innerText = data.max.fy;
    document.getElementById('share-min-value').innerText = data.min.val;
    document.getElementById('share-min-fy').innerText = data.min.fy;
}

async function init() {
    const urlParams = new URLSearchParams(window.location.search);
    const cik = urlParams.get('CIK') || '0000018230';
    const data = await fetchData(cik);
    if (data) {
        const processedData = processSharesData(data);
        updateUI(processedData);
    }
}

init();
