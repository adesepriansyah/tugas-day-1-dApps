const connectBtn = document.getElementById("connectBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");

// Avalanche Fuji Testnet chainId (hex)

const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  console.log({ balance });
  return (balance / 1e18).toFixed(4);
}

async function connectWallet() {
  clearError();
  if (typeof window.ethereum === "undefined") {
    showError("Core Wallet tidak terdeteksi. Silakan install Core Wallet.");
    return;
  }

  console.log("window.ethereum", window.ethereum);

  try {
    statusEl.textContent = "Connecting...";

    // Request wallet accounts
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    window.ethereum.on("chainChanged", handleChainChanged);
    window.ethereum.on("accountsChanged", handleAccountsChanged);
    console.log("accounts", accounts);
    const address = accounts[0];
    addressEl.textContent = shortenAddress(address);
    // Get chainId
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });

    console.log({ chainId });

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      errorTimer = setTimeout(() => {
        clearSuccess();
        errorTimer = null;
      }, 5000);
      showSuccess("Wallet connected successfully!");
      connectBtn.style.cursor = "not-allowed";
      connectBtn.style.pointerEvents = "not-allowed";
      connectBtn.disabled = true;
      connectBtn.style.opacity = "0.5";
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";

      // Get AVAX balance
      const balanceWei = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

      console.log({ balanceWei });

      balanceEl.textContent = formatAvaxBalance(balanceWei);
    } else {
      showError("Please switch to Avalanche Fuji ")
    }
  } catch (error) {
    console.error(error);
    showError("Connection Failed ❌");
  }
}

connectBtn.addEventListener("click", connectWallet);

function shortenAddress(address) {
  return address.slice(0,6)+"...."+address.slice(-4);
}

async function handleChainChanged(chainId) {
  if (chainId != "") {
    chainId = chainId;
    showSuccess("Chain changed successfully!");
    networkEl.textContent = "Chain Changed";
    statusEl.textContent = "Connected ✅";
    statusEl.style.color = "#4cd137";
    successTimer = setTimeout(() => {
      clearSuccess();
      successTimer = null;
    }, 5000);
  } else {
    networkEl.textContent = "Unknown Network";
    statusEl.textContent = "Connected ❌";
    statusEl.style.color = "#e84393";
  }
}

async function handleAccountsChanged(accounts) {
  if (accounts.length === 0) {
    showError("Account not found. Please connect to Core Wallet.");
  }else{
    showSuccess("Account changed successfully!");
    const address = accounts[0];
    addressEl.textContent = shortenAddress(address);
      const balanceWei = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

    balanceEl.textContent = formatAvaxBalance(balanceWei);
    successTimer = setTimeout(() => {
      clearSuccess();
      successTimer = null;
    }, 5000);
  }
}


// Error Handling
const errorBox = document.querySelector("#errorBox");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}
// success handling
const successBox = document.querySelector("#successBox");

function showSuccess(message) {
  successBox.textContent = message;
  successBox.classList.remove("hidden");
}

function clearSuccess() {
  successBox.textContent = "";
  successBox.classList.add("hidden");
}

