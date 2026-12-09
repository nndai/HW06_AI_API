# Sơ đồ quy trình sinh test API

```mermaid
flowchart LR
  A["Đặc tả API<br/>SRS + SEC-*"] --> B["AI sinh nháp<br/>36 case"]
  B --> C["Người audit<br/>+ khoá HTTP"]
  C --> D["Postman + Newman<br/>chạy thật"]
  D --> E["Bug → GitHub Issue<br/>kèm bằng chứng"]
  classDef ai fill:#ede9fe,stroke:#6d28d9,color:#4c1d95;
  classDef human fill:#ffedd5,stroke:#c2410c,color:#7c2d12;
  classDef tool fill:#e0f2fe,stroke:#0369a1,color:#0c4a6e;
  classDef plain fill:#f3f4f6,stroke:#9ca3af,color:#374151;
  class A plain;
  class B ai;
  class C human;
  class D tool;
  class E plain;
```

**Chú thích màu:** tím = AI soạn nháp · cam = con người quyết định · xanh = công cụ tất định.
