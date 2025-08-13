# Figma to React AI Converter

An AI-powered tool that converts Figma designs to functional React code using the QWEN 3 Coder model through OpenRouter.

## Features

- 🎨 **Accurate Design Replication**: Converts every element, layer, and property from Figma designs
- 🤖 **AI-Powered**: Uses QWEN 3 Coder model for intelligent code generation
- ⚛️ **React Components**: Generates clean, functional React components
- 🎯 **Tailwind CSS**: Outputs modern styling with Tailwind CSS
- 🔧 **TypeScript Support**: Full TypeScript support for type-safe code
- 📱 **Responsive Design**: Handles responsive layouts and breakpoints
- 🧩 **Component Recognition**: Smart detection of reusable components

## Prerequisites

- Node.js 18.0.0 or higher
- Figma account with API access
- OpenRouter account for AI model access

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd figma-to-react-ai
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your API keys in `.env`:
   - Get your Figma access token from [Figma Settings](https://www.figma.com/settings)
   - Get your OpenRouter API key from [OpenRouter](https://openrouter.ai/)

## Usage

### CLI Usage

```bash
# Convert a Figma design to React code
npx figma-to-react <figma-url>

# With custom output directory
npx figma-to-react <figma-url> --output ./my-components

# With specific styling framework
npx figma-to-react <figma-url> --style tailwind

# Enable TypeScript output
npx figma-to-react <figma-url> --typescript
```

### Programmatic Usage

```typescript
import { FigmaToReactConverter } from 'figma-to-react-ai';

const converter = new FigmaToReactConverter({
  figmaToken: 'your-figma-token',
  openRouterKey: 'your-openrouter-key'
});

const result = await converter.convert('figma-file-url');
console.log(result.components);
```

## Configuration

The tool can be configured through environment variables or CLI options:

| Option | Environment Variable | Description | Default |
|--------|---------------------|-------------|---------|
| `--output` | `OUTPUT_DIRECTORY` | Output directory for generated code | `./output` |
| `--style` | `COMPONENT_STYLE` | Styling framework (tailwind/css) | `tailwind` |
| `--typescript` | `TYPESCRIPT_OUTPUT` | Generate TypeScript code | `true` |
| `--debug` | `DEBUG_MODE` | Enable debug mode | `false` |

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Figma API     │───▶│  Design Parser   │───▶│   AI Processor  │
│   Integration   │    │   & Analyzer     │    │  (QWEN 3 Coder) │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                         │
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   File Output   │◀───│  Code Generator  │◀───│  Component      │
│   & Validation  │    │   & Optimizer    │    │  Recognition    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Development

```bash
# Run in development mode
npm run dev

# Build the project
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Format code
npm run format
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run the test suite
6. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Roadmap

- [ ] Support for Vue.js and Angular
- [ ] Advanced animation handling
- [ ] Component library integration
- [ ] Design system extraction
- [ ] Batch processing for multiple designs
- [ ] Web interface for easier usage
