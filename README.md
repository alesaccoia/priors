# Priors

**Priors** is a web-based tool for creating and analyzing Bayesian Networks. 

Named in honor of Bayesian priors, this application allows users to visually model complex decision problems, define conditional probabilities, and perform exact inference in real-time.

It is designed as a lightweight, modern web alternative to classic desktop tools like GeNIe.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/built%20with-React-61DAFB.svg)

## ✨ Features

- **Interactive Canvas**: Drag-and-drop interface to create nodes and define dependencies.
- **Exact Inference**: Real-time calculation of posterior probabilities using exact inference algorithms (variable elimination/enumeration).
- **Dynamic CPTs**: Easy-to-edit Conditional Probability Tables for every node.
- **Visual Evidence**: Click to observe states (set evidence) and immediately see how probabilities update across the entire network.
- **Data Visualization**: Integrated bar charts within nodes to visualize probability distributions.
- **Persistency**: Save your networks to local browser storage or export/import them as JSON files.
- **Tufte-Inspired Design**: A clean, "data-ink" focused aesthetic for distraction-free modeling.

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/alesaccoia/priors.git
   cd priors
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   # or
   npm run dev
   ```

4. Open `http://localhost:3000` (or the port shown in your terminal) in your browser.

## 📖 How to Use

1. **Add Nodes**: Click the **+ Node** button in the toolbar or press the shortcut to add a variable to the canvas.
2. **Connect**: Select the **Connect** tool (arrow icon) to draw dependencies between nodes (Parent → Child).
3. **Define Probabilities**: Click on any node to open the **Properties Panel**. Here you can rename the node, define its states (e.g., True/False, High/Medium/Low), and fill in the Conditional Probability Table (CPT).
4. **Set Evidence**: Double-click a bar in the node's chart, or use the dropdown arrow on the node header to observe a specific state (e.g., observing that "Grass is Wet").
5. **Analyze**: Watch as the probabilities of all other nodes update instantly based on the evidence provided.

## 🛠 Tech Stack

- **React**: UI Library
- **TypeScript**: Type safety and logic
- **Recharts**: Data visualization for node probability bars
- **Tailwind CSS**: Styling system
- **Lucide React**: Iconography

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## Acknowledgments

- Inspired by the [GeNIe Modeler](https://www.bayesfusion.com/genie/) by BayesFusion.
- Dedicated to the work of Judea Pearl.