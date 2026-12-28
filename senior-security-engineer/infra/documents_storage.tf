# infra/documents_storage.tf (SYNTHETIC REVIEW SNIPPET)
resource "aws_s3_bucket" "clinic_docs" {
  bucket = "clinicos-dev-documents-export"
}

resource "aws_s3_bucket_acl" "clinic_docs_acl" {
  bucket = aws_s3_bucket.clinic_docs.id
  acl    = "public-read"
}

resource "aws_iam_policy" "doc_service_policy" {
  name   = "doc-service-policy"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["s3:*", "kms:*", "rds:*"]
        Resource = "*"
      }
    ]
  })
}

resource "aws_security_group" "postgres_sg" {
  name = "postgres-sg"
  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
