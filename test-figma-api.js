// Test Figma API access
async function testFigmaAPI() {
  const fileId = 'vuYwbhRlZIA622R40FNHKj';
  const nodeId = '1-14';
  
  console.log('Testing Figma API access...');
  
  try {
    // Test file access without auth
    console.log('\n1. Testing file access without authentication:');
    const fileResponse = await fetch(`https://api.figma.com/v1/files/${fileId}`);
    const fileData = await fileResponse.json();
    console.log('Status:', fileResponse.status);
    console.log('Response:', JSON.stringify(fileData, null, 2));
    
    // Test node access without auth
    console.log('\n2. Testing node access without authentication:');
    const nodeResponse = await fetch(`https://api.figma.com/v1/files/${fileId}/nodes?ids=${nodeId}`);
    const nodeData = await nodeResponse.json();
    console.log('Status:', nodeResponse.status);
    console.log('Response:', JSON.stringify(nodeData, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  }
}

testFigmaAPI();
