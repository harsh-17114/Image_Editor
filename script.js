const filtersContainer = document.querySelector(".filters");
const imageCanvas = document.querySelector("#image-canvas");
const canvasCtx = imageCanvas.getContext("2d");
const imgInput = document.querySelector("#image-input");
const resetBtn = document.querySelector("#reset-btn");
const downloadBtn = document.querySelector("#download-btn");
const presetsContainer = document.querySelector(".presets");

const MAX_IMAGE_SIZE = 2000;
let image = null;

// Default Filter Configuration
const defaultFilters = {
    Brightness: {
        value: 100,
        min: 0,
        max: 200,
        unit: "%"
    },
    Contrast: {
        value: 100,
        min: 0,
        max: 200,
        unit: "%"
    },
    Saturation: {
        value: 100,
        min: 0,
        max: 200,
        unit: "%"
    },
    HueRotation: {
        value: 0,
        min: 0,
        max: 360,
        unit: "deg"
    },
    Blur: {
        value: 0,
        min: 0,
        max: 100,
        unit: "px"
    },
    GrayScale: {
        value: 0,
        min: 0,
        max: 100,
        unit: "%"
    },
    Sepia: {
        value: 0,
        min: 0,
        max: 100,
        unit: "%"
    },
    Opacity: {
        value: 100,
        min: 0,
        max: 100,
        unit: "%"
    },
    Invert: {
        value: 0,
        min: 0,
        max: 100,
        unit: "%"
    }
};

// Image Presets
const presets = {
    Normal: {
        Brightness: 100,
        Contrast: 100,
        Saturation: 100,
        HueRotation: 0,
        Blur: 0,
        GrayScale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },

    Vintage: {
        Brightness: 105,
        Contrast: 90,
        Saturation: 80,
        HueRotation: 10,
        Blur: 0,
        GrayScale: 10,
        Sepia: 40,
        Opacity: 100,
        Invert: 0
    },

    Cool: {
        Brightness: 100,
        Contrast: 110,
        Saturation: 120,
        HueRotation: 180,
        Blur: 0,
        GrayScale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },

    Warm: {
        Brightness: 110,
        Contrast: 105,
        Saturation: 120,
        HueRotation: 20,
        Blur: 0,
        GrayScale: 0,
        Sepia: 15,
        Opacity: 100,
        Invert: 0
    },

    BlackWhite: {
        Brightness: 100,
        Contrast: 120,
        Saturation: 0,
        HueRotation: 0,
        Blur: 0,
        GrayScale: 100,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },

    Dreamy: {
        Brightness: 110,
        Contrast: 90,
        Saturation: 120,
        HueRotation: 0,
        Blur: 2,
        GrayScale: 0,
        Sepia: 10,
        Opacity: 95,
        Invert: 0
    },

    Dramatic: {
        Brightness: 90,
        Contrast: 150,
        Saturation: 130,
        HueRotation: 0,
        Blur: 0,
        GrayScale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 0
    },

    Negative: {
        Brightness: 100,
        Contrast: 100,
        Saturation: 100,
        HueRotation: 0,
        Blur: 0,
        GrayScale: 0,
        Sepia: 0,
        Opacity: 100,
        Invert: 100
    }
};

let filters = structuredClone(defaultFilters);

// Create Filter Slider
function createFilterElement(name, unit, value, min, max) {
    const div = document.createElement("div");
    div.classList.add("filter");

    // Create the filter name and current value display
    const label = document.createElement("div");
    label.classList.add("filter-label");

    const p = document.createElement("p");
    p.textContent = name;

    const valueDisplay = document.createElement("span");
    valueDisplay.textContent = `${value}${unit}`;

    label.appendChild(p);
    label.appendChild(valueDisplay);

    // Create the range slider
    const input = document.createElement("input");
    input.type = "range";
    input.min = min;
    input.max = max;
    input.value = value;
    input.id = name;

    div.appendChild(label);
    div.appendChild(input);

    // Update the filter value
    input.addEventListener("input", (event) => {
        filters[name].value = input.value;
        valueDisplay.textContent = `${input.value}${unit}`;
        applyFilters();
    });

    return div;
}

// Create Preset Buttons
function createPresetElement(name) {
    const btn = document.createElement("button");
    btn.classList.add("btn");
    btn.textContent = name;

    // Apply all values from the selected preset
    btn.addEventListener("click", () => {
        const preset = presets[name];

        Object.keys(filters).forEach(key => {
            filters[key].value = preset[key];
            // Update the slider position
            const slider = document.getElementById(key);
            slider.value = preset[key];

            const valueDisplay = slider.parentElement.querySelector(".filter-label span");
            valueDisplay.textContent = `${preset[key]}${filters[key].unit}`;
        });
        applyFilters(); // Redraw the image with the preset applied
    });

    return btn;
}

// Create All Filters
function createFilters() {
    Object.keys(filters).forEach(key => {
        const filterElement = createFilterElement(key, filters[key].unit, filters[key].value, filters[key].min, filters[key].max);
        filtersContainer.appendChild(filterElement);
    });
}

// Create All Presets
function createPresets() {
    Object.keys(presets).forEach(key => {
        const presetElement = createPresetElement(key);
        presetsContainer.appendChild(presetElement);
    });
}

// Create the filter sliders and preset buttons
createFilters();
createPresets();

// Image Upload
imgInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    // Get the placeholder displayed before an image is selected
    const imagePlaceholder = document.querySelector(".placeholder");

    imageCanvas.style.display = "block";
    imagePlaceholder.style.display = "none";

    const img = new Image();

    // Create a temporary URL for the selected image file
    const objectUrl = URL.createObjectURL(file);

    img.src = objectUrl;
    image = img;

    img.onload = () => {
        URL.revokeObjectURL(objectUrl);

        // Scale large images while preserving their aspect ratio
        const scale = Math.min(MAX_IMAGE_SIZE / img.width, MAX_IMAGE_SIZE / img.height, 1);
        imageCanvas.width = Math.round(img.width * scale);
        imageCanvas.height = Math.round(img.height * scale);
        applyFilters();
    }
});

// Apply Image Filters
function applyFilters() {
    if (!image) {
        return;
    }

    canvasCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);

    // Build the CSS filter string from the current filter values
    canvasCtx.filter = `brightness(${filters.Brightness.value}${filters.Brightness.unit})
                        contrast(${filters.Contrast.value}${filters.Contrast.unit})
                        saturate(${filters.Saturation.value}${filters.Saturation.unit})
                        hue-rotate(${filters.HueRotation.value}${filters.HueRotation.unit})
                        blur(${filters.Blur.value}${filters.Blur.unit})
                        grayscale(${filters.GrayScale.value}${filters.GrayScale.unit})
                        sepia(${filters.Sepia.value}${filters.Sepia.unit})
                        opacity(${filters.Opacity.value}${filters.Opacity.unit})
                        invert(${filters.Invert.value}${filters.Invert.unit})`;

    // Draw the image using the resized canvas dimensions
    canvasCtx.drawImage(image, 0, 0, imageCanvas.width, imageCanvas.height);
}

// Reset Filters
resetBtn.addEventListener("click", () => {
    filters = structuredClone(defaultFilters);
    filtersContainer.innerHTML = "";
    createFilters();
    applyFilters();
});

// Download Edited Image
downloadBtn.addEventListener("click", () => {
    if (!image) {
        alert("Please choose an image first.");
        return;
    }

    const link = document.createElement("a");
    link.download = "edited-image.png";
    link.href = imageCanvas.toDataURL();
    link.click();
});