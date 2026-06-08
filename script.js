/**
 * FARMSPHERICA HYDROPONICS SAVINGS CALCULATOR
 * Interactive Logic & Calculator Math
 */

// --- 1. Configurations and Constants ---
const CONFIG = {
  metric: {
    water: { min: 100, max: 10000, step: 100, default: 2000, unit: "L/day", resultUnit: "L" },
    size: { min: 10, max: 2000, step: 10, default: 500, unit: "m²", resultUnit: "m²" },
    bathtubVolume: 150 // Average bathtub is ~150 Liters
  },
  imperial: {
    water: { min: 25, max: 2500, step: 25, default: 500, unit: "Gal/day", resultUnit: "Gal" },
    size: { min: 100, max: 20000, step: 100, default: 5000, unit: "sq ft", resultUnit: "sq ft" },
    bathtubVolume: 40 // Average bathtub is ~40 Gallons
  }
};

// Conversion factors
const CONVERSIONS = {
  litersToGallons: 0.264172,
  gallonsToLiters: 3.78541,
  sqmToSqft: 10.7639,
  sqftToSqm: 0.092903
};

// Current state
let currentSystem = "metric"; // "metric" or "imperial"

// --- 2. DOM Element Selectors ---
const unitMetricBtn = document.getElementById("unit-metric");
const unitImperialBtn = document.getElementById("unit-imperial");

const waterSlider = document.getElementById("water-slider");
const waterDisplay = document.getElementById("water-display");
const sizeSlider = document.getElementById("size-slider");
const sizeDisplay = document.getElementById("size-display");

const waterSavedValue = document.getElementById("water-saved-value");
const waterSavedSubtext = document.getElementById("water-saved-subtext");
const spaceSavedValue = document.getElementById("space-saved-value");
const spaceSavedSubtext = document.getElementById("space-saved-subtext");

const btnBlueprint = document.getElementById("btn-blueprint");
const blueprintModal = document.getElementById("blueprint-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const successCloseBtn = document.getElementById("success-close-btn");
const leadForm = document.getElementById("lead-form");
const modalFormContent = document.getElementById("modal-form-content");
const modalSuccessContent = document.getElementById("modal-success-content");
const successEmailMsg = document.getElementById("success-message");

// Summary display elements in Success card
const summaryWater = document.getElementById("summary-water");
const summarySpace = document.getElementById("summary-space");
const summaryNeededSpace = document.getElementById("summary-needed-space");

// --- 3. Helper Functions ---

/**
 * Format numbers with thousands separators
 */
function formatNumber(number) {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Update the visual background fill of a range slider track
 */
function updateSliderTrackFill(slider) {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value) || 0;
  const percentage = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, var(--primary-green) 0%, var(--primary-green) ${percentage}%, #e0e0e0 ${percentage}%, #e0e0e0 100%)`;
}

/**
 * Perform calculator calculations based on current inputs and update DOM
 */
function calculateSavings() {
  const waterVal = parseFloat(waterSlider.value);
  const sizeVal = parseFloat(sizeSlider.value);
  const config = CONFIG[currentSystem];

  // Water savings (95% saved)
  const waterSaved = Math.round(waterVal * 0.95);
  // space savings (80% saved)
  const spaceSaved = Math.round(sizeVal * 0.80);
  const spaceNeeded = Math.round(sizeVal * 0.20);

  // Equivalents (e.g. Bathtubs)
  const bathtubs = (waterSaved / config.bathtubVolume).toFixed(1);

  // Update DOM Output Text
  waterSavedValue.textContent = `${formatNumber(waterSaved)} ${config.water.resultUnit}`;
  waterSavedSubtext.textContent = `Saved daily • Equivalent to ${bathtubs} bathtubs`;

  spaceSavedValue.textContent = `${formatNumber(spaceSaved)} ${config.size.resultUnit}`;
  spaceSavedSubtext.textContent = `Only ${formatNumber(spaceNeeded)} ${config.size.resultUnit} needed to grow the same yield!`;

  // Update slider displays
  waterDisplay.textContent = `${formatNumber(waterVal)} ${config.water.unit}`;
  sizeDisplay.textContent = `${formatNumber(sizeVal)} ${config.size.unit}`;

  // Update sliders track coloring
  updateSliderTrackFill(waterSlider);
  updateSliderTrackFill(sizeSlider);
}

/**
 * Switch measurement system and dynamically convert current values
 */
function switchSystem(system) {
  if (currentSystem === system) return;

  const prevSystem = currentSystem;
  currentSystem = system;

  // Update buttons active state
  if (currentSystem === "metric") {
    unitMetricBtn.classList.add("active");
    unitMetricBtn.setAttribute("aria-selected", "true");
    unitImperialBtn.classList.remove("active");
    unitImperialBtn.setAttribute("aria-selected", "false");
  } else {
    unitImperialBtn.classList.add("active");
    unitImperialBtn.setAttribute("aria-selected", "true");
    unitMetricBtn.classList.remove("active");
    unitMetricBtn.setAttribute("aria-selected", "false");
  }

  // Configurations
  const prevConfig = CONFIG[prevSystem];
  const newConfig = CONFIG[currentSystem];

  // Store old values
  const oldWaterVal = parseFloat(waterSlider.value);
  const oldSizeVal = parseFloat(sizeSlider.value);

  // Convert values
  let newWaterVal, newSizeVal;

  if (currentSystem === "imperial") {
    // Metric (L, m²) -> Imperial (Gal, sq ft)
    newWaterVal = Math.round((oldWaterVal * CONVERSIONS.litersToGallons) / newConfig.water.step) * newConfig.water.step;
    newSizeVal = Math.round((oldSizeVal * CONVERSIONS.sqmToSqft) / newConfig.size.step) * newConfig.size.step;
  } else {
    // Imperial (Gal, sq ft) -> Metric (L, m²)
    newWaterVal = Math.round((oldWaterVal * CONVERSIONS.gallonsToLiters) / newConfig.water.step) * newConfig.water.step;
    newSizeVal = Math.round((oldSizeVal * CONVERSIONS.sqftToSqm) / newConfig.size.step) * newConfig.size.step;
  }

  // Clamp values inside limits
  newWaterVal = Math.max(newConfig.water.min, Math.min(newConfig.water.max, newWaterVal));
  newSizeVal = Math.max(newConfig.size.min, Math.min(newConfig.size.max, newSizeVal));

  // Re-configure Sliders
  waterSlider.min = newConfig.water.min;
  waterSlider.max = newConfig.water.max;
  waterSlider.step = newConfig.water.step;
  waterSlider.value = newWaterVal;
  waterSlider.setAttribute("aria-valuemin", newConfig.water.min);
  waterSlider.setAttribute("aria-valuemax", newConfig.water.max);
  waterSlider.setAttribute("aria-valuenow", newWaterVal);

  sizeSlider.min = newConfig.size.min;
  sizeSlider.max = newConfig.size.max;
  sizeSlider.step = newConfig.size.step;
  sizeSlider.value = newSizeVal;
  sizeSlider.setAttribute("aria-valuemin", newConfig.size.min);
  sizeSlider.setAttribute("aria-valuemax", newConfig.size.max);
  sizeSlider.setAttribute("aria-valuenow", newSizeVal);

  // Re-calculate
  calculateSavings();
}

// --- 4. Event Listeners ---

// Sliders movement
waterSlider.addEventListener("input", calculateSavings);
sizeSlider.addEventListener("input", calculateSavings);

// Unit toggle tabs
unitMetricBtn.addEventListener("click", () => switchSystem("metric"));
unitImperialBtn.addEventListener("click", () => switchSystem("imperial"));

// Modal Open/Close Controls
btnBlueprint.addEventListener("click", () => {
  // Reset modal state to form
  modalFormContent.style.display = "block";
  modalSuccessContent.style.display = "none";
  blueprintModal.classList.add("active");
});

function closeModal() {
  blueprintModal.classList.remove("active");
  // Reset form inputs
  leadForm.reset();
}

modalCloseBtn.addEventListener("click", closeModal);
successCloseBtn.addEventListener("click", closeModal);

// Close on clicking outside the modal content box
blueprintModal.addEventListener("click", (e) => {
  if (e.target === blueprintModal) {
    closeModal();
  }
});

// Modal Form Submission (Lead Capture)
leadForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("user-name").value.trim();
  const email = document.getElementById("user-email").value.trim();
  const growerType = document.getElementById("grower-type").value;

  if (!name || !email || !growerType) return;

  // Retrieve latest calculations to display in the receipt summary
  const waterVal = parseFloat(waterSlider.value);
  const sizeVal = parseFloat(sizeSlider.value);
  const config = CONFIG[currentSystem];

  const waterSaved = Math.round(waterVal * 0.95);
  const spaceSaved = Math.round(sizeVal * 0.80);
  const spaceNeeded = Math.round(sizeVal * 0.20);

  // Map growerType and display system recommendations
  const growerTypeLabels = {
    traditional: "Traditional Farmer",
    home: "Home / Hobby Grower",
    urban: "Commercial Urban Grower",
    edu: "Educator / School Lab"
  };
  
  const systemDesigns = {
    traditional: "Farmspherica NFT Commercial System",
    home: "Farmspherica Vertical A-Frame Tower",
    urban: "Farmspherica Multi-Tier LED Stack System",
    edu: "Farmspherica Smart Garden Classroom Kit"
  };

  const label = growerTypeLabels[growerType] || growerType;
  const design = systemDesigns[growerType] || "Farmspherica Custom Hydro System";
  
  // Reservoir: ~15% of daily usage, min 20L / 5 Gal
  const minRes = currentSystem === "metric" ? 20 : 5;
  const reservoirCap = Math.max(minRes, Math.round(waterVal * 0.15));

  // Fill in interactive success details
  successEmailMsg.innerHTML = `Hi <strong>${name}</strong>, here is your customized Farmspherica transition blueprint generated for your <strong>${label}</strong> configuration.`;

  summaryWater.textContent = `${formatNumber(waterSaved)} ${config.water.resultUnit} / day`;
  summarySpace.textContent = `${formatNumber(spaceSaved)} ${config.size.resultUnit}`;
  summaryNeededSpace.textContent = `${formatNumber(spaceNeeded)} ${config.size.resultUnit}`;

  if (document.getElementById("summary-system-design")) {
    document.getElementById("summary-system-design").textContent = design;
  }
  if (document.getElementById("summary-reservoir")) {
    document.getElementById("summary-reservoir").textContent = `${formatNumber(reservoirCap)} ${config.water.resultUnit}`;
  }

  // Transition modal UI state from Form to Success Card
  modalFormContent.style.display = "none";
  modalSuccessContent.style.display = "flex";
});

// --- 5. Initial Execution ---
calculateSavings();
