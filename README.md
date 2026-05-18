# MCP Server - ViaCEP (JS v2)

Servidor MCP para consulta de CEPs brasileiros usando a API ViaCEP, implementado em JavaScript puro com o SDK v2 (Alpha).

## Funcionalidades
- **get_address_info**: Consulta o endereço completo a partir de um CEP.

## Modos de Operação
- **stdio**: Transporte padrão via entrada/saída padrão.
- **http (SSE)**: Transporte via Server-Sent Events (ativado via porta).

## Instalação

```bash
npm install
```

## Uso

### Modo Stdio
```bash
node index.js
```

### Modo HTTP
```bash
npm run http
```
O servidor rodará em `http://localhost:3000`.

### Configuração no Claude Desktop/Gemini CLI
```json
{
  "mcpServers": {
    "viacep": {
      "command": "node",
      "args": ["/absolute/path/to/index.js"]
    }
  }
}
```

## Exemplo de Requisição (JSON-RPC)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_address_info",
    "arguments": {
      "cep": "01001000"
    }
  }
}
```
