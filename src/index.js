document.addEventListener('DOMContentLoaded', () => {
  const stockForm = document.getElementById('stockForm');
  const stockTableBody = document.querySelector('#stockTable tbody');

  // Add event listener for "+" buttons to show the next stock code field
  document.querySelectorAll('.addFieldButton').forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-target');
      const targetFieldGroup = document.getElementById(`${targetId}Group`);
      if (targetFieldGroup) {
        targetFieldGroup.style.display = 'flex'; // Show the next field
      }
    });
  });

  // Handle form submission
  stockForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Collect stock codes from all visible input fields
    const stockCodes = Array.from(document.querySelectorAll('input[name="stockCode"]'))
      .filter(input => input.value.trim() !== '') // Only include non-empty fields
      .map(input => input.value.trim())
      .join(',');

    if (!stockCodes) {
      alert('Please enter at least one stock code.');
      return;
    }

    try {
      // Fetch stock data from the API
      const response = await fetch(`https://z35lnmmzgi.execute-api.ap-east-1.amazonaws.com/prod/stocks?stocks=${stockCodes}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      // Clear previous table rows
      stockTableBody.innerHTML = '';

      // Populate the table with stock data
      Object.entries(data).forEach(([symbol, stock]) => {
        const row = document.createElement('tr');
        if (stock.error) {
          row.innerHTML = `
            <td>${symbol}</td>
            <td colspan="6" style="color: red;">${stock.error}</td>
          `;
        } else {
          row.innerHTML = `
            <td>${symbol}</td>
            <td>${stock.shortName_en || 'N/A'}</td>
            <td>${stock.dataTime}</td>
            <td>${stock.close}</td>
            <td>${stock.high}</td>
            <td>${stock.low}</td>
            <td>${stock.open}</td>
            <td>${stock.previousClose}</td>
            <td>${stock.volume}</td>
          `;
        }
        stockTableBody.appendChild(row);
      });
    } catch (error) {
      console.error('Error fetching stock data:', error);
      alert(`Error: ${error.message}`);
    }
  });
});