# Figma API Reference

## 📚 Official Documentation
- **Main API Docs**: https://www.figma.com/developers/api
- **Your Figma App**: https://www.figma.com/developers/

## 🔑 Your Figma App Details
- **Client ID**: `sQwIb31CKhAYRFhmIQ2aGx`
- **Client Secret**: `EFjse3hGPi5GdogvDtRxiJSMloa2Fn`

## 🎯 What We're Using

Our tool uses the **REST API** with a **Personal Access Token** for direct access:

### Key Endpoints We Use:
1. **Get File**: `GET /v1/files/:key`
   - Retrieves the full design structure
   - Returns all nodes, components, and styles

2. **Get Images**: `GET /v1/images/:key`
   - Downloads assets (images, icons)
   - Supports PNG, JPG, SVG formats

3. **Get Nodes**: `GET /v1/files/:key/nodes`
   - Gets specific nodes by ID
   - Used for detailed component analysis

### Authentication:
```
Header: X-Figma-Token: YOUR_PERSONAL_ACCESS_TOKEN
```

## 🔧 How Our Tool Uses the API

### 1. **File Extraction**
```typescript
// Get complete file structure
const response = await figmaAPI.get(`/files/${fileId}`);
const figmaFile = response.data;
```

### 2. **Asset Download**
```typescript
// Get image URLs
const images = await figmaAPI.get(`/images/${fileId}`, {
  params: { ids: nodeIds.join(','), format: 'png' }
});
```

### 3. **Component Analysis**
```typescript
// Analyze specific nodes
const nodes = await figmaAPI.get(`/files/${fileId}/nodes`, {
  params: { ids: componentIds.join(',') }
});
```

## 📊 Data Structure We Parse

### Figma Node Types:
- `DOCUMENT` - Root document
- `CANVAS` - Page/artboard
- `FRAME` - Container/component
- `GROUP` - Grouped elements
- `TEXT` - Text layers
- `RECTANGLE` - Shapes
- `VECTOR` - Icons/illustrations
- `INSTANCE` - Component instances

### Properties We Extract:
- **Layout**: Position, size, constraints
- **Styling**: Colors, fonts, effects, borders
- **Content**: Text, images, fills
- **Structure**: Parent-child relationships

## 🎨 Design-to-Code Mapping

| Figma Element | React Component | Styling |
|---------------|-----------------|---------|
| Frame | `<div>` | Flexbox/Grid |
| Text | `<span>` or `<p>` | Typography |
| Rectangle | `<div>` | Background/Border |
| Vector | `<svg>` or `<img>` | Icon component |
| Instance | Custom Component | Reusable component |

## 🚀 Getting Started

1. **Get Personal Access Token**:
   - Go to [Figma Settings](https://www.figma.com/settings)
   - Create personal access token
   - Add to `.env` file

2. **Test the Connection**:
   ```bash
   npm run dev -- setup
   ```

3. **Convert a Design**:
   ```bash
   npm run dev -- "https://www.figma.com/file/your-file-id"
   ```

## 📝 API Rate Limits

- **Rate Limit**: 1000 requests per minute
- **File Size**: No explicit limit, but large files may timeout
- **Image Downloads**: Concurrent downloads supported

## 🔍 Debugging API Calls

Enable debug mode to see all API calls:
```bash
npm run dev -- "figma-url" --debug
```

This will show:
- API request URLs
- Response status codes
- Data structure received
- Processing steps

## 📖 Additional Resources

- **Figma Plugin API**: For building Figma plugins
- **Webhooks**: For real-time design updates
- **Community**: Figma developer community forums

---

**Note**: The OAuth app you created (`sQwIb31CKhAYRFhmIQ2aGx`) could be used for building a web app where users authorize access to their Figma files. For our current tool, the personal access token is simpler and more direct.
