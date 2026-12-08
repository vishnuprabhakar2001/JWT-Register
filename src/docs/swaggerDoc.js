export const openApiSpec = {
  "openapi": "3.0.3",
  "info": {
    "title": "ReckomateAI Organisation Backend API",
    "version": "1.0.0",
    "description": "Complete interactive Swagger API documentation for Reckomate AI Organisation Admin, Subadmin, and Student Platform.",
    "contact": {
      "name": "Reckomate AI Support",
      "email": "reckomateai@gmail.com"
    }
  },
  "servers": [
    {
      "url": "http://localhost:8002",
      "description": "Local Container (Port 8002)"
    },
    {
      "url": "/",
      "description": "Current Host"
    }
  ],
  "security": [
    {
      "HTTPBearer": []
    },
    {
      "BearerAuth": []
    }
  ],
  "paths": {
    "/api/organisation-admin/login": {
      "post": {
        "tags": [
          "Organisation Admin Authentication"
        ],
        "summary": "Login Organisation User Api",
        "operationId": "login_organisation_user_api_api_organisation_admin_login_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OrganisationAdminLoginSchema"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "anyOf": [
                    {
                      "$ref": "#/components/schemas/TokenResponseSchema"
                    },
                    {
                      "$ref": "#/components/schemas/SubAdminTokenResponseSchema"
                    }
                  ],
                  "title": "Response Login Organisation User Api Api Organisation Admin Login Post"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/refresh-access-token": {
      "post": {
        "tags": [
          "Organisation Admin Authentication"
        ],
        "summary": "Refresh Access Token Api",
        "operationId": "refresh_access_token_api_api_organisation_admin_refresh_access_token_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RefreshAccessTokenRequestSchema"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/RefreshAccessTokenResponseSchema"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/subadmins": {
      "get": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Get All Subadmins Api",
        "operationId": "get_all_subadmins_api_api_organisation_admin_subadmins_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "items": {
                    "$ref": "#/components/schemas/OrganisationSubAdminResponseSchema"
                  },
                  "type": "array",
                  "title": "Response Get All Subadmins Api Api Organisation Admin Subadmins Get"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      },
      "post": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Create Subadmin Api",
        "operationId": "create_subadmin_api_api_organisation_admin_subadmins_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OrganisationSubAdminCreateSchema"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OrganisationSubAdminResponseSchema"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/subadmins/{subadmin_id}": {
      "get": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Get Subadmin Api",
        "operationId": "get_subadmin_api_api_organisation_admin_subadmins__subadmin_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subadmin_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subadmin Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OrganisationSubAdminResponseSchema"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Update Subadmin Api",
        "operationId": "update_subadmin_api_api_organisation_admin_subadmins__subadmin_id__patch",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subadmin_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subadmin Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OrganisationSubAdminUpdateSchema"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/OrganisationSubAdminResponseSchema"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Delete Subadmin Api",
        "operationId": "delete_subadmin_api_api_organisation_admin_subadmins__subadmin_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subadmin_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subadmin Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/subadmins/{subadmin_id}/block": {
      "post": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Block Sub Admin Route",
        "operationId": "block_sub_admin_route_api_organisation_admin_subadmins__subadmin_id__block_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subadmin_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subadmin Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/subadmins/{subadmin_id}/unblock": {
      "post": {
        "tags": [
          "Organisation SubAdmins"
        ],
        "summary": "Unblock Sub Admin Route",
        "operationId": "unblock_sub_admin_route_api_organisation_admin_subadmins__subadmin_id__unblock_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subadmin_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subadmin Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/grades/create_grade": {
      "post": {
        "tags": [
          "Grades"
        ],
        "summary": "Create Grade",
        "operationId": "create_grade_api_grades_create_grade_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/GradeCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/grades/update_grade/{grade_id}": {
      "put": {
        "tags": [
          "Grades"
        ],
        "summary": "Update Grade",
        "operationId": "update_grade_api_grades_update_grade__grade_id__put",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "grade_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Grade Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/GradeUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/grades/get_grade_by_id/{grade_id}": {
      "get": {
        "tags": [
          "Grades"
        ],
        "summary": "Get Grade By Id",
        "operationId": "get_grade_by_id_api_grades_get_grade_by_id__grade_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "grade_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Grade Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/grades/get_all_grade": {
      "get": {
        "tags": [
          "Grades"
        ],
        "summary": "Get All Grade",
        "operationId": "get_all_grade_api_grades_get_all_grade_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/grades/delete_grade/{grade_id}": {
      "delete": {
        "tags": [
          "Grades"
        ],
        "summary": "Delete Grade",
        "operationId": "delete_grade_api_grades_delete_grade__grade_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "grade_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Grade Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/subjects/add_subject": {
      "post": {
        "tags": [
          "Subjects"
        ],
        "summary": "Add Subject",
        "operationId": "add_subject_api_subjects_add_subject_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SubjectCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/subjects/update_subject/{subject_id}": {
      "put": {
        "tags": [
          "Subjects"
        ],
        "summary": "Update Subject",
        "operationId": "update_subject_api_subjects_update_subject__subject_id__put",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subject_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subject Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SubjectUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/subjects/get_subject_by_id/{subject_id}": {
      "get": {
        "tags": [
          "Subjects"
        ],
        "summary": "Get Subject By Id",
        "operationId": "get_subject_by_id_api_subjects_get_subject_by_id__subject_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subject_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subject Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/subjects/get_all_subject": {
      "get": {
        "tags": [
          "Subjects"
        ],
        "summary": "Get All Subject",
        "operationId": "get_all_subject_api_subjects_get_all_subject_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/subjects/delete_subject/{subject_id}": {
      "delete": {
        "tags": [
          "Subjects"
        ],
        "summary": "Delete Subject",
        "operationId": "delete_subject_api_subjects_delete_subject__subject_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subject_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subject Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-color-grade/create-organisation-color-grade": {
      "post": {
        "tags": [
          "Organisation Color Grade"
        ],
        "summary": "Create Organisation Color Grade",
        "operationId": "create_organisation_color_grade_api_organisation_color_grade_create_organisation_color_grade_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ColorGradeRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-color-grade/update-organisation-color-grade": {
      "put": {
        "tags": [
          "Organisation Color Grade"
        ],
        "summary": "Update Organisation Color Grade",
        "operationId": "update_organisation_color_grade_api_organisation_color_grade_update_organisation_color_grade_put",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ColorGradeRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-color-grade/delete-organisation-color-grade": {
      "delete": {
        "tags": [
          "Organisation Color Grade"
        ],
        "summary": "Delete Organisation Color Grade",
        "operationId": "delete_organisation_color_grade_api_organisation_color_grade_delete_organisation_color_grade_delete",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-color-grade/get-organisation-color-grade": {
      "get": {
        "tags": [
          "Organisation Color Grade"
        ],
        "summary": "Get Organisation Color Grade",
        "operationId": "get_organisation_color_grade_api_organisation_color_grade_get_organisation_color_grade_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/color-grade/get-student-color_grade": {
      "get": {
        "tags": [
          "Student Color Grade"
        ],
        "summary": "Get Student Color Grade",
        "operationId": "get_student_color_grade_api_student_color_grade_get_student_color_grade_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-logo/add-logo": {
      "post": {
        "tags": [
          "Organisation Logo"
        ],
        "summary": "Add Logo",
        "operationId": "add_logo_api_organisation_logo_add_logo_post",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_add_logo_api_organisation_logo_add_logo_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-logo/update-logo": {
      "put": {
        "tags": [
          "Organisation Logo"
        ],
        "summary": "Update Logo",
        "operationId": "update_logo_api_organisation_logo_update_logo_put",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_update_logo_api_organisation_logo_update_logo_put"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-logo/get-logo": {
      "get": {
        "tags": [
          "Organisation Logo"
        ],
        "summary": "Get Logo",
        "operationId": "get_logo_api_organisation_logo_get_logo_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-logo/delete-logo": {
      "delete": {
        "tags": [
          "Organisation Logo"
        ],
        "summary": "Delete Logo",
        "operationId": "delete_logo_api_organisation_logo_delete_logo_delete",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/logo/get-student-logo": {
      "get": {
        "tags": [
          "Student Logo"
        ],
        "summary": "Get Student Logo",
        "operationId": "get_student_logo_api_student_logo_get_student_logo_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads": {
      "get": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "List Bulk Candidate Uploads",
        "operationId": "list_bulk_candidate_uploads_api_organisation_admin_bulk_candidate_uploads_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      },
      "post": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Create Bulk Candidate Upload",
        "operationId": "create_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads_post",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_create_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads/{upload_id}/download": {
      "get": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Download Bulk Candidate Upload",
        "operationId": "download_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__download_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "upload_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Upload Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads/{upload_id}": {
      "get": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Get Bulk Candidate Upload",
        "operationId": "get_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "upload_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Upload Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Update Bulk Candidate Upload",
        "operationId": "update_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__put",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "upload_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Upload Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/x-www-form-urlencoded": {
              "schema": {
                "$ref": "#/components/schemas/Body_update_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__put"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Delete Bulk Candidate Upload",
        "operationId": "delete_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "upload_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Upload Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads/bulk-delete": {
      "post": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Bulk Delete Candidate Uploads",
        "operationId": "bulk_delete_candidate_uploads_api_organisation_admin_bulk_candidate_uploads_bulk_delete_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/BulkDeleteRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads/candidates/delete": {
      "post": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Delete Bulk Candidates",
        "operationId": "delete_bulk_candidates_api_organisation_admin_bulk_candidate_uploads_candidates_delete_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CandidateDeleteRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/bulk-candidate-uploads/candidates": {
      "post": {
        "tags": [
          "Bulk Candidate Uploads"
        ],
        "summary": "Create Candidates",
        "description": "Add one or many students to a previously uploaded Excel file.\nAllowed for Organisation Admin and SubAdmin.\n\ngrade_id + file_id must match an existing upload of this\norganisation, otherwise a 404 is returned. The students are\nappended to that Excel file and the upload's row counts increase.",
        "operationId": "create_candidates_api_organisation_admin_bulk_candidate_uploads_candidates_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SingleCandidateCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/documents": {
      "get": {
        "tags": [
          "Organisation Documents"
        ],
        "summary": "Get All Documents Api",
        "operationId": "get_all_documents_api_api_organisation_admin_documents_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      },
      "post": {
        "tags": [
          "Organisation Documents"
        ],
        "summary": "Upload Document Api",
        "operationId": "upload_document_api_api_organisation_admin_documents_post",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_upload_document_api_api_organisation_admin_documents_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/documents/{file_id}": {
      "delete": {
        "tags": [
          "Organisation Documents"
        ],
        "summary": "Delete Document Api",
        "operationId": "delete_document_api_api_organisation_admin_documents__file_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "file_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "File Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/documents/bulk-delete": {
      "post": {
        "tags": [
          "Organisation Documents"
        ],
        "summary": "Bulk Delete Documents Api",
        "operationId": "bulk_delete_documents_api_api_organisation_admin_documents_bulk_delete_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/BulkDocumentDeleteRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/tests/generate": {
      "post": {
        "tags": [
          "Organisation Tests"
        ],
        "summary": "Generate Test Api",
        "operationId": "generate_test_api_api_organisation_admin_tests_generate_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/GenerateTestRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/tests": {
      "get": {
        "tags": [
          "Organisation Tests"
        ],
        "summary": "List Tests Api",
        "operationId": "list_tests_api_api_organisation_admin_tests_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/tests/{test_id}": {
      "get": {
        "tags": [
          "Organisation Tests"
        ],
        "summary": "Get Test Api",
        "operationId": "get_test_api_api_organisation_admin_tests__test_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Organisation Tests"
        ],
        "summary": "Delete Test Api",
        "operationId": "delete_test_api_api_organisation_admin_tests__test_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/verify-otp": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Verify Otp",
        "operationId": "verify_otp_api_auth_verify_otp_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/VerifyOTPRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StudentLoginResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/refresh-token": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Refresh Token",
        "operationId": "refresh_token_api_auth_refresh_token_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RefreshTokenRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StudentLoginResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/logout": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Logout",
        "operationId": "logout_api_auth_logout_post",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LogoutResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/auth/fcm-token": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Update Fcm Token",
        "operationId": "update_fcm_token_api_auth_fcm_token_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateFCMTokenRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateFCMTokenResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisations/sync-otp": {
      "post": {
        "tags": [
          "Internal User Sync"
        ],
        "summary": "Sync Candidate Otp",
        "operationId": "sync_candidate_otp_api_organisations_sync_otp_post",
        "parameters": [
          {
            "name": "X-Internal-Secret",
            "in": "header",
            "required": true,
            "schema": {
              "type": "string",
              "title": "X-Internal-Secret"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SyncOTPRequest"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SyncOTPResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/assigned-tests": {
      "get": {
        "tags": [
          "Assigned Tests"
        ],
        "summary": "Get All Assigned Tests Api",
        "operationId": "get_all_assigned_tests_api_api_organisation_admin_assigned_tests_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      },
      "post": {
        "tags": [
          "Assigned Tests"
        ],
        "summary": "Assign Test Api",
        "operationId": "assign_test_api_api_organisation_admin_assigned_tests_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/AssignTestRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/assigned-tests/{assigned_test_id}": {
      "delete": {
        "tags": [
          "Assigned Tests"
        ],
        "summary": "Delete Assigned Test Api",
        "operationId": "delete_assigned_test_api_api_organisation_admin_assigned_tests__assigned_test_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/assigned-tests": {
      "get": {
        "tags": [
          "Student Assigned Tests"
        ],
        "summary": "Get Student Assigned Tests Api",
        "operationId": "get_student_assigned_tests_api_api_student_assigned_tests_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/assigned-tests/{assigned_test_id}": {
      "get": {
        "tags": [
          "Student Assigned Tests"
        ],
        "summary": "Get Student Assigned Test By Id Api",
        "operationId": "get_student_assigned_test_by_id_api_api_student_assigned_tests__assigned_test_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/assigned-tests/{assigned_test_id}/study-summary": {
      "get": {
        "tags": [
          "Student Study Summary"
        ],
        "summary": "Get Student Study Summary Api",
        "description": "Study summary of one assigned test of the logged-in student.\nOnly available when attempts_count >= 1 and retest_available is true.",
        "operationId": "get_student_study_summary_api_api_student_assigned_tests__assigned_test_id__study_summary_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/tests/{assigned_test_id}/start": {
      "post": {
        "tags": [
          "Student Test Attempts"
        ],
        "summary": "Start Test Api",
        "description": "Start a test / retest, or resume an unfinished attempt.",
        "operationId": "start_test_api_api_student_tests__assigned_test_id__start_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/tests/{assigned_test_id}/retests": {
      "post": {
        "tags": [
          "Student Test Attempts"
        ],
        "summary": "Start Retest Api",
        "description": "Create or resume the student's persisted practice attempt.",
        "operationId": "start_retest_api_api_student_tests__assigned_test_id__retests_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/test-attempts/{attempt_id}/submit": {
      "post": {
        "tags": [
          "Student Test Attempts"
        ],
        "summary": "Submit Test Api",
        "description": "Submit all answers of an attempt. Graded on the server.",
        "operationId": "submit_test_api_api_student_test_attempts__attempt_id__submit_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "attempt_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Attempt Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SubmitTestRequest"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/test-history": {
      "get": {
        "tags": [
          "Student Test Attempts"
        ],
        "summary": "Get Student Test History Api",
        "description": "All attempts of the logged-in student, grouped by test.",
        "operationId": "get_student_test_history_api_api_student_test_history_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/test-attempts/{subject_id}/result": {
      "get": {
        "tags": [
          "Student Test Attempts"
        ],
        "summary": "Get Subject Result Api",
        "description": "Subject wise result of the logged-in student.\n\nTop: subject name, average score %, completed tests, total attempts,\ntotal retests. Below: every assigned test of the subject with all its\nsubmitted attempts (Original / Retest), marks, submitted date & time,\ntime taken and the improvement message of the latest attempt.",
        "operationId": "get_subject_result_api_api_student_test_attempts__subject_id__result_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "subject_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Subject Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SubjectResultResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/test-results": {
      "get": {
        "tags": [
          "Test Results"
        ],
        "summary": "Get Test Results Api",
        "description": "One row per assigned test: assigned / completed / average score.",
        "operationId": "get_test_results_api_api_organisation_admin_test_results_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/organisation-admin/test-results/{assigned_test_id}": {
      "get": {
        "tags": [
          "Test Results"
        ],
        "summary": "Get Each Student Test Result Api",
        "description": "Ranking and score of every student of one assigned test.",
        "operationId": "get_each_student_test_result_api_api_organisation_admin_test_results__assigned_test_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/reels/add_reels": {
      "post": {
        "tags": [
          "Reels"
        ],
        "summary": "Add Reels",
        "operationId": "add_reels_api_reels_add_reels_post",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_add_reels_api_reels_add_reels_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/reels/get_all_reels": {
      "get": {
        "tags": [
          "Reels"
        ],
        "summary": "Get All Reels",
        "operationId": "get_all_reels_api_reels_get_all_reels_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/reels/update_reel_caption/{reel_id}": {
      "put": {
        "tags": [
          "Reels"
        ],
        "summary": "Update Reel Caption",
        "operationId": "update_reel_caption_api_reels_update_reel_caption__reel_id__put",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "reel_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Reel Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ReelCaptionUpdate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/reels/delete_reel/{reel_id}": {
      "delete": {
        "tags": [
          "Reels"
        ],
        "summary": "Delete Reel",
        "operationId": "delete_reel_api_reels_delete_reel__reel_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "reel_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Reel Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/reels/get_all_reels": {
      "get": {
        "tags": [
          "Student Reels"
        ],
        "summary": "Get All Reels Student",
        "operationId": "get_all_reels_student_api_student_reels_get_all_reels_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/reels/save_reel_by_reel_id/{reel_id}": {
      "post": {
        "tags": [
          "Student Reels"
        ],
        "summary": "Save Reel By Reel Id",
        "operationId": "save_reel_by_reel_id_api_student_reels_save_reel_by_reel_id__reel_id__post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "reel_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Reel Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/SaveReelRequest"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/reels/get_all_saved_reels_by_student": {
      "get": {
        "tags": [
          "Student Reels"
        ],
        "summary": "Get All Saved Reels By Student",
        "operationId": "get_all_saved_reels_by_student_api_student_reels_get_all_saved_reels_by_student_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/materials/upload_material": {
      "post": {
        "tags": [
          "Materials"
        ],
        "summary": "Upload Material",
        "operationId": "upload_material_api_materials_upload_material_post",
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "$ref": "#/components/schemas/Body_upload_material_api_materials_upload_material_post"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialUploadResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/materials/get_all_materials": {
      "get": {
        "tags": [
          "Materials"
        ],
        "summary": "Get All Materials",
        "operationId": "get_all_materials_api_materials_get_all_materials_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialListResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/materials/download_material/{material_id}": {
      "get": {
        "tags": [
          "Materials"
        ],
        "summary": "Download Material",
        "operationId": "download_material_api_materials_download_material__material_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "material_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Material Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialDownloadResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/materials/delete_material/{material_id}": {
      "delete": {
        "tags": [
          "Materials"
        ],
        "summary": "Delete Material",
        "operationId": "delete_material_api_materials_delete_material__material_id__delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "material_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Material Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialDeleteResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/materials/get_all_materials": {
      "get": {
        "tags": [
          "Student Materials"
        ],
        "summary": "Get All Materials Student",
        "operationId": "get_all_materials_student_api_student_materials_get_all_materials_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialListResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/student/materials/download_material/{material_id}": {
      "get": {
        "tags": [
          "Student Materials"
        ],
        "summary": "Download Material Student",
        "operationId": "download_material_student_api_student_materials_download_material__material_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "material_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Material Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MaterialDownloadResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/leaderboard/live-tests": {
      "get": {
        "tags": [
          "Leaderboard & Monitoring"
        ],
        "summary": "Screen A: Live tests overview statistics & cards",
        "description": "Returns live tests overview stats and list for the current organisation actor (Admin / SubAdmin).",
        "operationId": "get_live_tests_overview_endpoint_api_leaderboard_live_tests_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "additionalProperties": true,
                  "type": "object",
                  "title": "Response Get Live Tests Overview Endpoint Api Leaderboard Live Tests Get"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/leaderboard/{assigned_test_id}": {
      "get": {
        "tags": [
          "Leaderboard & Monitoring"
        ],
        "summary": "Screen B: Individual test live leaderboard & ranked students",
        "description": "Returns real-time leaderboard rankings for a specific assigned test.",
        "operationId": "get_test_leaderboard_endpoint_api_leaderboard__assigned_test_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "assigned_test_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Assigned Test Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "additionalProperties": true,
                  "title": "Response Get Test Leaderboard Endpoint Api Leaderboard  Assigned Test Id  Get"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[UPDATED] Get all accessible chat rooms for the logged-in user",
        "operationId": "list_chat_rooms_api_api_chat_rooms_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "include_inactive",
            "in": "query",
            "required": false,
            "schema": {
              "type": "boolean",
              "description": "Include inactive or deleted rooms",
              "default": false,
              "title": "Include Inactive"
            },
            "description": "Include inactive or deleted rooms"
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomListResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/direct": {
      "post": {
        "tags": [
          "One to One Chat"
        ],
        "summary": "[NEW] Create or retrieve unique 1:1 direct chat room between two users (alias)",
        "operationId": "create_or_get_direct_chat_api_api_chat_rooms_direct_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/DirectChatCreateRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/chat/direct": {
      "post": {
        "tags": [
          "One to One Chat"
        ],
        "summary": "[NEW] Create or retrieve unique 1:1 direct chat room between two users",
        "operationId": "create_or_get_direct_chat_api_api_chat_direct_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/DirectChatCreateRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/chat/members": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[UPDATED] View organisation people or grade group members based on optional filters",
        "operationId": "get_grade_members_api_api_chat_members_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "grade_id",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "description": "Optional Grade ID for grade group member filtering",
              "title": "Grade Id"
            },
            "description": "Optional Grade ID for grade group member filtering"
          },
          {
            "name": "room_id",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "description": "Optional Room ID for grade group member filtering",
              "title": "Room Id"
            },
            "description": "Optional Room ID for grade group member filtering"
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 100
                },
                {
                  "type": "null"
                }
              ],
              "description": "Search user or candidate by name, email, or phone",
              "title": "Search"
            },
            "description": "Search user or candidate by name, email, or phone"
          },
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 1,
              "title": "Page"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "default": 50,
              "title": "Limit"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMemberListResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/messages": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[UPDATED] Get paginated chat message history in chronological order",
        "operationId": "get_room_messages_api_api_chat_rooms__room_id__messages_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          },
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 1,
              "title": "Page"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "default": 50,
              "title": "Limit"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMessageListResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[UPDATED] Send a new chat message and broadcast to room participants",
        "operationId": "send_room_message_api_api_chat_rooms__room_id__messages_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ChatMessageCreate"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMessageResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/mentions": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[OLD] Search active room members for @ mentions",
        "operationId": "search_room_mentions_api_api_chat_rooms__room_id__mentions_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 100
                },
                {
                  "type": "null"
                }
              ],
              "description": "Partial name search for @ mentions",
              "title": "Search"
            },
            "description": "Partial name search for @ mentions"
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/MentionSearchResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/messages/{message_id}": {
      "patch": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[OLD] Edit own message within 2 minutes of sending",
        "operationId": "edit_room_message_api_api_chat_rooms__room_id__messages__message_id__patch",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          },
          {
            "name": "message_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Message Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/ChatMessageEditRequest"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMessageResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/messages/{message_id}/unsend": {
      "delete": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[OLD] Unsend message for everyone in the group (original sender only)",
        "operationId": "unsend_room_message_api_api_chat_rooms__room_id__messages__message_id__unsend_delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          },
          {
            "name": "message_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Message Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMessageActionResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/messages/{message_id}/delete-for-me": {
      "delete": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[OLD] Hide message from requesting user view only",
        "operationId": "delete_room_message_for_me_api_api_chat_rooms__room_id__messages__message_id__delete_for_me_delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          },
          {
            "name": "message_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Message Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatMessageActionResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/clear": {
      "post": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Clear conversation message history only for the requesting user",
        "operationId": "clear_room_chat_api_api_chat_rooms__room_id__clear_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomActionResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/for-me": {
      "delete": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Delete conversation only for the requesting user (alias)",
        "operationId": "delete_room_chat_api_api_chat_rooms__room_id__for_me_delete",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomActionResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/delete": {
      "post": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Delete conversation only for the requesting user",
        "operationId": "delete_room_chat_api_api_chat_rooms__room_id__delete_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatRoomActionResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/rooms/{room_id}/read": {
      "post": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Mark room as read for the requesting user",
        "operationId": "mark_room_as_read_api_api_chat_rooms__room_id__read_post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "room_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Room Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatReadStatusResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/unread-count": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Get unread message badge count across accessible rooms",
        "operationId": "get_unread_count_api_api_chat_unread_count_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatUnreadCountResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/chat/notifications": {
      "get": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Get in-app chat notifications history for the logged-in user",
        "operationId": "get_notifications_api_api_chat_notifications_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "default": 1,
              "title": "Page"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "default": 50,
              "title": "Limit"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ChatNotificationListResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/chat/notifications/mark-all-read": {
      "post": {
        "tags": [
          "Grade Group Chat"
        ],
        "summary": "[NEW] Mark all in-app chat notifications as read",
        "operationId": "mark_all_notifications_read_api_api_chat_notifications_mark_all_read_post",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/getChatdocument": {
      "get": {
        "tags": [
          "AI Chat"
        ],
        "summary": "Get Document Chat Documents",
        "operationId": "get_document_chat_documents_getChatdocument_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/createChatSessions": {
      "post": {
        "tags": [
          "AI Chat"
        ],
        "summary": "Create Document Chat Session",
        "operationId": "create_document_chat_session_createChatSessions_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/DocumentChatSessionCreate"
              }
            }
          },
          "required": true
        },
        "responses": {
          "201": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/getChatSessions": {
      "get": {
        "tags": [
          "AI Chat"
        ],
        "summary": "List Document Chat Sessions",
        "operationId": "list_document_chat_sessions_getChatSessions_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "document_file_id",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "title": "Document File Id"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "default": 20,
              "title": "Limit"
            }
          },
          {
            "name": "cursor",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "title": "Cursor"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/getChatMessagesbySessionId/{session_id}": {
      "get": {
        "tags": [
          "AI Chat"
        ],
        "summary": "Get Document Chat Messages",
        "operationId": "get_document_chat_messages_getChatMessagesbySessionId__session_id__get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "session_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Session Id"
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "default": 50,
              "title": "Limit"
            }
          },
          {
            "name": "before",
            "in": "query",
            "required": false,
            "schema": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "title": "Before"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/createChatMessages/{session_id}": {
      "post": {
        "tags": [
          "AI Chat"
        ],
        "summary": "Send Document Chat Message",
        "operationId": "send_document_chat_message_createChatMessages__session_id__post",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "session_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Session Id"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/DocumentChatMessageCreate"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/organisation-admin/organisation-dashboard": {
      "post": {
        "tags": [
          "Organisation Dashboard"
        ],
        "summary": "Organisation Dashboard Api",
        "description": "Dashboard of the organisation of the logged-in Organisation Admin\nor SubAdmin, for the last `last_days` days.",
        "operationId": "organisation_dashboard_api_api_organisation_admin_organisation_dashboard_post",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/OrganisationDashboardRequest"
              }
            }
          },
          "required": true
        },
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/notifications/unread-count": {
      "get": {
        "tags": [
          "Notifications"
        ],
        "summary": "Get unread notification count for the authenticated student",
        "description": "Returns the unread notifications count for the student bell icon badge.",
        "operationId": "get_unread_count_api_api_notifications_unread_count_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/notifications/read-all": {
      "patch": {
        "tags": [
          "Notifications"
        ],
        "summary": "Mark all notifications as read for the authenticated student",
        "description": "Marks all unread notifications for the authenticated student as read.",
        "operationId": "mark_all_read_api_api_notifications_read_all_patch",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        },
        "security": [
          {
            "HTTPBearer": []
          }
        ]
      }
    },
    "/api/notifications": {
      "get": {
        "tags": [
          "Notifications"
        ],
        "summary": "Get paginated notification history for the authenticated student",
        "description": "Returns notifications history for the logged-in student, sorted newest first.\nDerived strictly from the student's JWT identity.",
        "operationId": "get_notifications_api_api_notifications_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "minimum": 1,
              "description": "Page number, 1-indexed",
              "default": 1,
              "title": "Page"
            },
            "description": "Page number, 1-indexed"
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "maximum": 100,
              "minimum": 1,
              "description": "Items per page",
              "default": 20,
              "title": "Limit"
            },
            "description": "Items per page"
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/notifications/{notification_id}/read": {
      "patch": {
        "tags": [
          "Notifications"
        ],
        "summary": "Mark a specific notification as read",
        "description": "Marks a single notification as read if it belongs to the authenticated student.\nIdempotent on repeated calls.",
        "operationId": "mark_single_read_api_api_notifications__notification_id__read_patch",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "notification_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "title": "Notification Id"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/api/student/usage/summary": {
      "get": {
        "tags": [
          "Student Usage Analytics"
        ],
        "summary": "Get 7-Day Student Usage Analytics Summary",
        "description": "Returns the authenticated student's 7-day usage metrics including daily average,\nweekly total, today's usage, and local midnight-split daily breakdowns.",
        "operationId": "get_student_usage_summary_api_student_usage_summary_get",
        "security": [
          {
            "HTTPBearer": []
          }
        ],
        "parameters": [
          {
            "name": "timezone",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string",
              "description": "Student local IANA timezone e.g. Asia/Kolkata",
              "default": "Asia/Kolkata",
              "title": "Timezone"
            },
            "description": "Student local IANA timezone e.g. Asia/Kolkata"
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StudentUsageSummaryResponse"
                }
              }
            }
          },
          "422": {
            "description": "Validation Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/HTTPValidationError"
                }
              }
            }
          }
        }
      }
    },
    "/": {
      "get": {
        "summary": "Root",
        "operationId": "root__get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        }
      }
    },
    "/health": {
      "get": {
        "summary": "Health",
        "operationId": "health_health_get",
        "responses": {
          "200": {
            "description": "Successful Response",
            "content": {
              "application/json": {
                "schema": {}
              }
            }
          }
        }
      }
    },
    "/api/materials/file/{material_id}": {
      "get": {
        "tags": [
          "Study Materials"
        ],
        "summary": "Download Material File",
        "parameters": [
          {
            "name": "material_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Identifier for material_id"
          }
        ],
        "responses": {
          "200": {
            "description": "Successful Response"
          }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "AssignTestRequest": {
        "properties": {
          "test_id": {
            "type": "string",
            "maxLength": 24,
            "minLength": 24,
            "title": "Test Id",
            "description": "MongoDB test ID",
            "examples": [
              "6ae1eabad95db958f52941e2"
            ]
          },
          "scheduled_date": {
            "type": "string",
            "format": "date",
            "title": "Scheduled Date",
            "description": "Scheduled date in YYYY-MM-DD format",
            "examples": [
              "2026-10-29"
            ]
          },
          "scheduled_time": {
            "type": "string",
            "title": "Scheduled Time",
            "description": "Indian Standard Time (IST), 24-hour HH:MM format",
            "examples": [
              "17:46"
            ]
          }
        },
        "type": "object",
        "required": [
          "test_id",
          "scheduled_date",
          "scheduled_time"
        ],
        "title": "AssignTestRequest"
      },
      "Body_add_logo_api_organisation_logo_add_logo_post": {
        "properties": {
          "logo_image": {
            "type": "string",
            "format": "binary",
            "description": "PNG image (.png), maximum 10 MB."
          },
          "logo_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Logo Name",
            "description": "Optional. Maximum 100 characters."
          }
        },
        "type": "object",
        "required": [
          "logo_image"
        ],
        "title": "Body_add_logo_api_organisation_logo_add_logo_post"
      },
      "Body_add_reels_api_reels_add_reels_post": {
        "properties": {
          "video": {
            "type": "string",
            "format": "binary",
            "description": "Alias for video_file"
          },
          "caption": {
            "type": "string",
            "title": "Caption",
            "description": "Maximum 240 characters."
          },
          "video_file": {
            "type": "string",
            "format": "binary",
            "description": "MP4 video, maximum 100 MB and 30 seconds."
          }
        },
        "type": "object",
        "required": [
          "caption"
        ],
        "title": "Body_add_reels_api_reels_add_reels_post"
      },
      "Body_create_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads_post": {
        "properties": {
          "grade_id": {
            "type": "string",
            "title": "Grade Id"
          },
          "file": {
            "type": "string",
            "format": "binary",
            "description": "Excel (.xlsx) or CSV (.csv) file"
          }
        },
        "type": "object",
        "required": [
          "grade_id",
          "file"
        ],
        "title": "Body_create_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads_post"
      },
      "Body_update_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__put": {
        "properties": {
          "grade_id": {
            "type": "string",
            "title": "Grade Id"
          }
        },
        "type": "object",
        "required": [
          "grade_id"
        ],
        "title": "Body_update_bulk_candidate_upload_api_organisation_admin_bulk_candidate_uploads__upload_id__put"
      },
      "Body_update_logo_api_organisation_logo_update_logo_put": {
        "properties": {
          "logo_image": {
            "type": "string",
            "format": "binary",
            "description": "Optional new PNG image (.png), maximum 10 MB."
          },
          "logo_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Logo Name",
            "description": "Optional new name. Maximum 100 characters."
          }
        },
        "type": "object",
        "title": "Body_update_logo_api_organisation_logo_update_logo_put"
      },
      "Body_upload_document_api_api_organisation_admin_documents_post": {
        "properties": {
          "grade_id": {
            "type": "string",
            "title": "Grade Id"
          },
          "subject_id": {
            "type": "string",
            "title": "Subject Id"
          },
          "upload_document": {
            "type": "string",
            "format": "binary",
            "description": ".pdf, .doc, .docx, .txt, .ppt, .pptx or image (.png, .jpg, .jpeg, .webp, .bmp, .tif, .tiff), maximum 20 MB."
          },
          "website_url": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Website Url",
            "description": "Public website link, e.g. https://www.geeksforgeeks.org/cpp/c-plus-plus/ . All related pages linked from this page (same website, same section) are read automatically, however many there are. Send this OR upload_document OR youtube_url."
          },
          "youtube_url": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Youtube Url",
            "description": "Public YouTube video link, e.g. https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID . The speech of the video is converted to text. Send this OR upload_document OR website_url."
          }
        },
        "type": "object",
        "required": [
          "grade_id",
          "subject_id"
        ],
        "title": "Body_upload_document_api_api_organisation_admin_documents_post"
      },
      "Body_upload_material_api_materials_upload_material_post": {
        "properties": {
          "material_title": {
            "type": "string",
            "title": "Material Title",
            "description": "Maximum 200 characters."
          },
          "file": {
            "type": "string",
            "format": "binary",
            "description": "Alias for material_file"
          },
          "material_file": {
            "type": "string",
            "format": "binary",
            "description": ".doc, .docx, .pdf or .txt, maximum 20 MB."
          }
        },
        "type": "object",
        "required": [
          "material_title"
        ],
        "title": "Body_upload_material_api_materials_upload_material_post"
      },
      "BulkDeleteRequest": {
        "properties": {
          "upload_ids": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "minItems": 1,
            "title": "Upload Ids"
          }
        },
        "type": "object",
        "required": [
          "upload_ids"
        ],
        "title": "BulkDeleteRequest"
      },
      "BulkDocumentDeleteRequest": {
        "properties": {
          "file_ids": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "maxItems": 500,
            "minItems": 1,
            "title": "File Ids"
          }
        },
        "type": "object",
        "required": [
          "file_ids"
        ],
        "title": "BulkDocumentDeleteRequest"
      },
      "CandidateDeleteRequest": {
        "properties": {
          "candidate_ids": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "maxItems": 500,
            "minItems": 1,
            "title": "Candidate Ids"
          }
        },
        "type": "object",
        "required": [
          "candidate_ids"
        ],
        "title": "CandidateDeleteRequest",
        "description": "One or many candidate (student) ids to delete."
      },
      "CandidateItem": {
        "properties": {
          "name": {
            "type": "string",
            "maxLength": 100,
            "minLength": 1,
            "title": "Name"
          },
          "email": {
            "type": "string",
            "maxLength": 254,
            "minLength": 3,
            "title": "Email"
          },
          "phone": {
            "type": "string",
            "maxLength": 25,
            "minLength": 1,
            "title": "Phone"
          }
        },
        "type": "object",
        "required": [
          "name",
          "email",
          "phone"
        ],
        "title": "CandidateItem",
        "description": "One student to be added."
      },
      "ChatMemberItem": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Email",
            "default": ""
          },
          "phone": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Phone",
            "default": ""
          },
          "role": {
            "type": "string",
            "title": "Role"
          },
          "grade_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade Id"
          },
          "grade": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade"
          },
          "section": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Section"
          },
          "is_active": {
            "type": "boolean",
            "title": "Is Active",
            "default": true
          },
          "joined_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Joined At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "name",
          "role"
        ],
        "title": "ChatMemberItem"
      },
      "ChatMemberListResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total": {
            "type": "integer",
            "title": "Total"
          },
          "grade_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade Id"
          },
          "items": {
            "items": {
              "$ref": "#/components/schemas/ChatMemberItem"
            },
            "type": "array",
            "title": "Items"
          }
        },
        "type": "object",
        "required": [
          "total",
          "items"
        ],
        "title": "ChatMemberListResponse"
      },
      "ChatMessageActionResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "message_id": {
            "type": "string",
            "title": "Message Id"
          }
        },
        "type": "object",
        "required": [
          "message",
          "message_id"
        ],
        "title": "ChatMessageActionResponse"
      },
      "ChatMessageCreate": {
        "properties": {
          "message": {
            "type": "string",
            "maxLength": 2000,
            "minLength": 1,
            "title": "Message",
            "description": "Text content of the message"
          },
          "mentions": {
            "items": {
              "$ref": "#/components/schemas/MentionItem"
            },
            "type": "array",
            "title": "Mentions"
          }
        },
        "type": "object",
        "required": [
          "message"
        ],
        "title": "ChatMessageCreate"
      },
      "ChatMessageEditRequest": {
        "properties": {
          "message": {
            "type": "string",
            "maxLength": 2000,
            "minLength": 1,
            "title": "Message",
            "description": "Updated text content of the message"
          },
          "mentions": {
            "items": {
              "$ref": "#/components/schemas/MentionItem"
            },
            "type": "array",
            "title": "Mentions"
          }
        },
        "type": "object",
        "required": [
          "message"
        ],
        "title": "ChatMessageEditRequest"
      },
      "ChatMessageListResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total": {
            "type": "integer",
            "title": "Total"
          },
          "page": {
            "type": "integer",
            "title": "Page"
          },
          "limit": {
            "type": "integer",
            "title": "Limit"
          },
          "items": {
            "items": {
              "$ref": "#/components/schemas/ChatMessageResponse"
            },
            "type": "array",
            "title": "Items"
          }
        },
        "type": "object",
        "required": [
          "total",
          "page",
          "limit",
          "items"
        ],
        "title": "ChatMessageListResponse"
      },
      "ChatMessageResponse": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "room_id": {
            "type": "string",
            "title": "Room Id"
          },
          "organisation_id": {
            "type": "string",
            "title": "Organisation Id"
          },
          "grade_id": {
            "type": "string",
            "title": "Grade Id"
          },
          "sender_id": {
            "type": "string",
            "title": "Sender Id"
          },
          "sender_role": {
            "type": "string",
            "title": "Sender Role"
          },
          "sender_name": {
            "type": "string",
            "title": "Sender Name"
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "message_type": {
            "type": "string",
            "title": "Message Type",
            "default": "text"
          },
          "mentions": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "title": "Mentions"
          },
          "edited": {
            "type": "boolean",
            "title": "Edited",
            "default": false
          },
          "edited_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Edited At"
          },
          "deleted_for_everyone": {
            "type": "boolean",
            "title": "Deleted For Everyone",
            "default": false
          },
          "deleted_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Deleted At"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          },
          "is_deleted": {
            "type": "boolean",
            "title": "Is Deleted",
            "default": false
          },
          "ins_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Ins Id"
          }
        },
        "type": "object",
        "required": [
          "id",
          "room_id",
          "organisation_id",
          "grade_id",
          "sender_id",
          "sender_role",
          "sender_name",
          "message",
          "created_at"
        ],
        "title": "ChatMessageResponse"
      },
      "ChatNotificationItem": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "recipient_id": {
            "type": "string",
            "title": "Recipient Id"
          },
          "sender_id": {
            "type": "string",
            "title": "Sender Id"
          },
          "sender_name": {
            "type": "string",
            "title": "Sender Name"
          },
          "room_id": {
            "type": "string",
            "title": "Room Id"
          },
          "room_name": {
            "type": "string",
            "title": "Room Name"
          },
          "message_snippet": {
            "type": "string",
            "title": "Message Snippet"
          },
          "is_read": {
            "type": "boolean",
            "title": "Is Read",
            "default": false
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "recipient_id",
          "sender_id",
          "sender_name",
          "room_id",
          "room_name",
          "message_snippet",
          "created_at"
        ],
        "title": "ChatNotificationItem"
      },
      "ChatNotificationListResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total": {
            "type": "integer",
            "title": "Total"
          },
          "unread_total": {
            "type": "integer",
            "title": "Unread Total"
          },
          "items": {
            "items": {
              "$ref": "#/components/schemas/ChatNotificationItem"
            },
            "type": "array",
            "title": "Items"
          }
        },
        "type": "object",
        "required": [
          "total",
          "unread_total",
          "items"
        ],
        "title": "ChatNotificationListResponse"
      },
      "ChatReadStatusResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "room_id": {
            "type": "string",
            "title": "Room Id"
          },
          "unread_count": {
            "type": "integer",
            "title": "Unread Count",
            "default": 0
          }
        },
        "type": "object",
        "required": [
          "room_id"
        ],
        "title": "ChatReadStatusResponse"
      },
      "ChatRoomActionResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "room_id": {
            "type": "string",
            "title": "Room Id"
          }
        },
        "type": "object",
        "required": [
          "message",
          "room_id"
        ],
        "title": "ChatRoomActionResponse"
      },
      "ChatRoomListResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total": {
            "type": "integer",
            "title": "Total"
          },
          "items": {
            "items": {
              "$ref": "#/components/schemas/ChatRoomResponse"
            },
            "type": "array",
            "title": "Items"
          }
        },
        "type": "object",
        "required": [
          "total",
          "items"
        ],
        "title": "ChatRoomListResponse"
      },
      "ChatRoomResponse": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "organisation_id": {
            "type": "string",
            "title": "Organisation Id"
          },
          "grade_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade Id",
            "default": ""
          },
          "room_type": {
            "type": "string",
            "title": "Room Type"
          },
          "room_name": {
            "type": "string",
            "title": "Room Name"
          },
          "created_by": {
            "type": "string",
            "title": "Created By"
          },
          "member_count": {
            "type": "integer",
            "title": "Member Count"
          },
          "last_message": {
            "type": "string",
            "title": "Last Message",
            "default": ""
          },
          "last_message_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Last Message At"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "title": "Created At"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "title": "Updated At"
          },
          "is_active": {
            "type": "boolean",
            "title": "Is Active"
          },
          "participant_ids": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "title": "Participant Ids"
          },
          "ins_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Ins Id"
          }
        },
        "type": "object",
        "required": [
          "id",
          "organisation_id",
          "room_type",
          "room_name",
          "created_by",
          "member_count",
          "created_at",
          "updated_at",
          "is_active"
        ],
        "title": "ChatRoomResponse"
      },
      "ChatUnreadCountResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total_unread": {
            "type": "integer",
            "title": "Total Unread"
          },
          "rooms": {
            "additionalProperties": {
              "type": "integer"
            },
            "type": "object",
            "title": "Rooms"
          }
        },
        "type": "object",
        "required": [
          "total_unread"
        ],
        "title": "ChatUnreadCountResponse"
      },
      "ColorGradeRequest": {
        "properties": {
          "color_grade": {
            "type": "string",
            "maxLength": 50,
            "minLength": 1,
            "title": "Color Grade",
            "description": "Color grade of the organisation, sent as a string"
          }
        },
        "type": "object",
        "required": [
          "color_grade"
        ],
        "title": "ColorGradeRequest",
        "description": "Request body used by both create and update.\n\n{\n    \"color_grade\": \"string\"\n}"
      },
      "DailyUsageItem": {
        "properties": {
          "date": {
            "type": "string",
            "title": "Date",
            "description": "YYYY-MM-DD"
          },
          "day": {
            "type": "string",
            "title": "Day",
            "description": "Full day name e.g. Tuesday"
          },
          "day_short": {
            "type": "string",
            "title": "Day Short",
            "description": "Short day name e.g. Tue"
          },
          "total_seconds": {
            "type": "integer",
            "title": "Total Seconds"
          },
          "total_minutes": {
            "type": "integer",
            "title": "Total Minutes"
          },
          "formatted_time": {
            "type": "string",
            "title": "Formatted Time"
          },
          "session_count": {
            "type": "integer",
            "title": "Session Count"
          },
          "is_today": {
            "type": "boolean",
            "title": "Is Today"
          }
        },
        "type": "object",
        "required": [
          "date",
          "day",
          "day_short",
          "total_seconds",
          "total_minutes",
          "formatted_time",
          "session_count",
          "is_today"
        ],
        "title": "DailyUsageItem"
      },
      "DirectChatCreateRequest": {
        "properties": {
          "target_user_id": {
            "type": "string",
            "minLength": 1,
            "title": "Target User Id",
            "description": "Target user ID to start direct chat with"
          }
        },
        "type": "object",
        "required": [
          "target_user_id"
        ],
        "title": "DirectChatCreateRequest"
      },
      "DocumentChatMessageCreate": {
        "properties": {
          "message": {
            "type": "string",
            "maxLength": 4000,
            "minLength": 1,
            "title": "Message"
          }
        },
        "type": "object",
        "required": [
          "message"
        ],
        "title": "DocumentChatMessageCreate"
      },
      "DocumentChatSessionCreate": {
        "properties": {
          "document_file_id": {
            "type": "string",
            "maxLength": 128,
            "minLength": 1,
            "title": "Document File Id"
          },
          "title": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 160
              },
              {
                "type": "null"
              }
            ],
            "title": "Title"
          }
        },
        "type": "object",
        "required": [
          "document_file_id"
        ],
        "title": "DocumentChatSessionCreate"
      },
      "GenerateTestRequest": {
        "properties": {
          "file_id": {
            "type": "string",
            "maxLength": 100,
            "minLength": 1,
            "title": "File Id"
          },
          "test_title": {
            "type": "string",
            "maxLength": 200,
            "minLength": 1,
            "title": "Test Title"
          },
          "question_types": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "maxItems": 1,
            "minItems": 1,
            "title": "Question Types"
          },
          "num_questions": {
            "type": "integer",
            "minimum": 1,
            "title": "Num Questions"
          },
          "num_choices": {
            "anyOf": [
              {
                "type": "integer",
                "maximum": 6,
                "minimum": 2
              },
              {
                "type": "null"
              }
            ],
            "title": "Num Choices",
            "default": 4
          },
          "difficulty_levels": {
            "items": {
              "type": "string"
            },
            "type": "array",
            "maxItems": 1,
            "minItems": 1,
            "title": "Difficulty Levels"
          },
          "language": {
            "type": "string",
            "maxLength": 50,
            "minLength": 1,
            "title": "Language",
            "default": "English"
          },
          "duration": {
            "anyOf": [
              {
                "type": "integer",
                "maximum": 1440,
                "minimum": 0
              },
              {
                "type": "null"
              }
            ],
            "title": "Duration"
          }
        },
        "type": "object",
        "required": [
          "file_id",
          "test_title",
          "question_types",
          "num_questions",
          "difficulty_levels"
        ],
        "title": "GenerateTestRequest",
        "description": "Request body of POST /api/organisation-admin/tests/generate\n\nExample:\n{\n  \"file_id\": \"b723cb61-b434-4d08-864a-54d13b86c2f0\",\n  \"test_title\": \"Economics Unit Test 1\",\n  \"question_types\": \"True/False\",\n  \"num_questions\": 10,\n  \"num_choices\": 4,\n  \"difficulty_levels\": [\"Medium\"],\n  \"language\": \"English\",\n  \"duration\": 30\n}\n\nExactly ONE question type and ONE difficulty level are accepted in\nthe request. (All 4 types x 3 levels are still generated and saved in\nthe database; only the requested one is returned in the response.)"
      },
      "GradeCreate": {
        "properties": {
          "grade": {
            "type": "string",
            "maxLength": 50,
            "minLength": 1,
            "title": "Grade",
            "description": "Grade name, for example 10"
          },
          "section": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 50,
                "minLength": 1
              },
              {
                "type": "null"
              }
            ],
            "title": "Section",
            "description": "Optional section name, for example A"
          }
        },
        "type": "object",
        "required": [
          "grade"
        ],
        "title": "GradeCreate"
      },
      "GradeUpdate": {
        "properties": {
          "grade": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 50,
                "minLength": 1
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade"
          },
          "section": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 50,
                "minLength": 1
              },
              {
                "type": "null"
              }
            ],
            "title": "Section"
          }
        },
        "type": "object",
        "title": "GradeUpdate"
      },
      "HTTPValidationError": {
        "properties": {
          "detail": {
            "items": {
              "$ref": "#/components/schemas/ValidationError"
            },
            "type": "array",
            "title": "Detail"
          }
        },
        "type": "object",
        "title": "HTTPValidationError"
      },
      "LogoutResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message",
            "default": "Logged out successfully"
          }
        },
        "type": "object",
        "title": "LogoutResponse"
      },
      "MaterialData": {
        "properties": {
          "material_id": {
            "type": "string",
            "title": "Material Id"
          },
          "material_title": {
            "type": "string",
            "title": "Material Title"
          },
          "file_name": {
            "type": "string",
            "title": "File Name"
          },
          "file_size": {
            "type": "string",
            "title": "File Size"
          },
          "file_size_bytes": {
            "type": "integer",
            "title": "File Size Bytes"
          },
          "created_by": {
            "type": "string",
            "title": "Created By"
          },
          "created_at": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Created At"
          }
        },
        "type": "object",
        "required": [
          "material_id",
          "material_title",
          "file_name",
          "file_size",
          "file_size_bytes",
          "created_by"
        ],
        "title": "MaterialData"
      },
      "MaterialDeleteResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "data": {
            "anyOf": [
              {
                "additionalProperties": true,
                "type": "object"
              },
              {
                "type": "null"
              }
            ],
            "title": "Data"
          }
        },
        "type": "object",
        "required": [
          "message"
        ],
        "title": "MaterialDeleteResponse"
      },
      "MaterialDownloadData": {
        "properties": {
          "material_id": {
            "type": "string",
            "title": "Material Id"
          },
          "file_name": {
            "type": "string",
            "title": "File Name"
          },
          "download_url": {
            "type": "string",
            "title": "Download Url"
          },
          "expires_in_seconds": {
            "type": "integer",
            "title": "Expires In Seconds"
          }
        },
        "type": "object",
        "required": [
          "material_id",
          "file_name",
          "download_url",
          "expires_in_seconds"
        ],
        "title": "MaterialDownloadData"
      },
      "MaterialDownloadResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "data": {
            "$ref": "#/components/schemas/MaterialDownloadData"
          }
        },
        "type": "object",
        "required": [
          "message",
          "data"
        ],
        "title": "MaterialDownloadResponse"
      },
      "MaterialListResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "count": {
            "type": "integer",
            "title": "Count"
          },
          "data": {
            "items": {
              "$ref": "#/components/schemas/MaterialData"
            },
            "type": "array",
            "title": "Data"
          }
        },
        "type": "object",
        "required": [
          "message",
          "count",
          "data"
        ],
        "title": "MaterialListResponse"
      },
      "MaterialUploadResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "data": {
            "$ref": "#/components/schemas/MaterialData"
          }
        },
        "type": "object",
        "required": [
          "message",
          "data"
        ],
        "title": "MaterialUploadResponse"
      },
      "MentionItem": {
        "properties": {
          "user_id": {
            "type": "string",
            "title": "User Id"
          }
        },
        "type": "object",
        "required": [
          "user_id"
        ],
        "title": "MentionItem"
      },
      "MentionSearchResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "total": {
            "type": "integer",
            "title": "Total"
          },
          "items": {
            "items": {
              "$ref": "#/components/schemas/MentionUserItem"
            },
            "type": "array",
            "title": "Items"
          }
        },
        "type": "object",
        "required": [
          "total",
          "items"
        ],
        "title": "MentionSearchResponse"
      },
      "MentionUserItem": {
        "properties": {
          "user_id": {
            "type": "string",
            "title": "User Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "role": {
            "type": "string",
            "title": "Role"
          },
          "profile_image": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Profile Image"
          }
        },
        "type": "object",
        "required": [
          "user_id",
          "name",
          "role"
        ],
        "title": "MentionUserItem"
      },
      "OrganisationAdminLoginSchema": {
        "properties": {
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "password": {
            "type": "string",
            "maxLength": 128,
            "minLength": 1,
            "title": "Password"
          }
        },
        "type": "object",
        "required": [
          "email",
          "password"
        ],
        "title": "OrganisationAdminLoginSchema"
      },
      "OrganisationAdminResponseSchema": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "organisation_admin_id": {
            "type": "string",
            "title": "Organisation Admin Id"
          },
          "organisation_id": {
            "type": "string",
            "title": "Organisation Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "organisation_name": {
            "type": "string",
            "title": "Organisation Name"
          },
          "is_active": {
            "type": "boolean",
            "title": "Is Active"
          },
          "created_at": {
            "type": "string",
            "title": "Created At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "organisation_admin_id",
          "organisation_id",
          "name",
          "email",
          "organisation_name",
          "is_active",
          "created_at"
        ],
        "title": "OrganisationAdminResponseSchema"
      },
      "OrganisationDashboardRequest": {
        "properties": {
          "last_days": {
            "type": "integer",
            "maximum": 3650,
            "minimum": 1,
            "title": "Last Days",
            "description": "Number of days counted back from today (e.g. 30).",
            "examples": [
              30
            ]
          }
        },
        "additionalProperties": false,
        "type": "object",
        "required": [
          "last_days"
        ],
        "title": "OrganisationDashboardRequest"
      },
      "OrganisationSubAdminCreateSchema": {
        "properties": {
          "name": {
            "type": "string",
            "maxLength": 100,
            "minLength": 2,
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "password": {
            "type": "string",
            "maxLength": 128,
            "minLength": 8,
            "title": "Password"
          }
        },
        "type": "object",
        "required": [
          "name",
          "email",
          "password"
        ],
        "title": "OrganisationSubAdminCreateSchema"
      },
      "OrganisationSubAdminLoginDataSchema": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "organisation_admin_id": {
            "type": "string",
            "title": "Organisation Admin Id"
          },
          "organisation_name": {
            "type": "string",
            "title": "Organisation Name"
          },
          "status": {
            "type": "string",
            "title": "Status"
          }
        },
        "type": "object",
        "required": [
          "id",
          "name",
          "email",
          "organisation_admin_id",
          "organisation_name",
          "status"
        ],
        "title": "OrganisationSubAdminLoginDataSchema"
      },
      "OrganisationSubAdminResponseSchema": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "type": "string",
            "format": "email",
            "title": "Email"
          },
          "organisation_admin_id": {
            "type": "string",
            "title": "Organisation Admin Id"
          },
          "organisation_name": {
            "type": "string",
            "title": "Organisation Name"
          },
          "status": {
            "type": "string",
            "title": "Status"
          },
          "created_at": {
            "type": "string",
            "title": "Created At"
          },
          "updated_at": {
            "type": "string",
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "name",
          "email",
          "organisation_admin_id",
          "organisation_name",
          "status",
          "created_at",
          "updated_at"
        ],
        "title": "OrganisationSubAdminResponseSchema"
      },
      "OrganisationSubAdminUpdateSchema": {
        "properties": {
          "name": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 100,
                "minLength": 2
              },
              {
                "type": "null"
              }
            ],
            "title": "Name"
          },
          "email": {
            "anyOf": [
              {
                "type": "string",
                "format": "email"
              },
              {
                "type": "null"
              }
            ],
            "title": "Email"
          },
          "password": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 128,
                "minLength": 8
              },
              {
                "type": "null"
              }
            ],
            "title": "Password"
          },
          "is_active": {
            "anyOf": [
              {
                "type": "boolean"
              },
              {
                "type": "null"
              }
            ],
            "title": "Is Active"
          }
        },
        "type": "object",
        "title": "OrganisationSubAdminUpdateSchema"
      },
      "ReelCaptionUpdate": {
        "properties": {
          "caption": {
            "type": "string",
            "maxLength": 240,
            "minLength": 1,
            "title": "Caption",
            "description": "Reel description, up to 240 characters."
          }
        },
        "type": "object",
        "required": [
          "caption"
        ],
        "title": "ReelCaptionUpdate"
      },
      "RefreshAccessTokenRequestSchema": {
        "properties": {
          "refresh_token": {
            "type": "string",
            "maxLength": 512,
            "minLength": 10,
            "title": "Refresh Token"
          }
        },
        "type": "object",
        "required": [
          "refresh_token"
        ],
        "title": "RefreshAccessTokenRequestSchema"
      },
      "RefreshAccessTokenResponseSchema": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "role": {
            "type": "string",
            "title": "Role"
          },
          "access_token": {
            "type": "string",
            "title": "Access Token"
          },
          "refresh_token": {
            "type": "string",
            "title": "Refresh Token"
          },
          "token_type": {
            "type": "string",
            "title": "Token Type",
            "default": "bearer"
          },
          "expires_in": {
            "type": "integer",
            "title": "Expires In"
          },
          "refresh_token_expires_in": {
            "type": "integer",
            "title": "Refresh Token Expires In"
          }
        },
        "type": "object",
        "required": [
          "message",
          "role",
          "access_token",
          "refresh_token",
          "expires_in",
          "refresh_token_expires_in"
        ],
        "title": "RefreshAccessTokenResponseSchema"
      },
      "RefreshTokenRequest": {
        "properties": {
          "refresh_token": {
            "type": "string",
            "minLength": 20,
            "title": "Refresh Token"
          }
        },
        "type": "object",
        "required": [
          "refresh_token"
        ],
        "title": "RefreshTokenRequest"
      },
      "SaveReelRequest": {
        "properties": {
          "is_saved": {
            "type": "boolean",
            "title": "Is Saved"
          }
        },
        "type": "object",
        "required": [
          "is_saved"
        ],
        "title": "SaveReelRequest"
      },
      "SingleCandidateCreate": {
        "properties": {
          "grade_id": {
            "type": "string",
            "minLength": 1,
            "title": "Grade Id"
          },
          "file_id": {
            "type": "string",
            "maxLength": 100,
            "minLength": 1,
            "title": "File Id"
          },
          "candidates": {
            "items": {
              "$ref": "#/components/schemas/CandidateItem"
            },
            "type": "array",
            "maxItems": 500,
            "minItems": 1,
            "title": "Candidates"
          }
        },
        "type": "object",
        "required": [
          "grade_id",
          "file_id",
          "candidates"
        ],
        "title": "SingleCandidateCreate",
        "description": "Request body: add ONE OR MANY students to an already uploaded\nExcel file of a grade (grade_id + file_id must match).",
        "example": {
          "candidates": [
            {
              "email": "vishnu@gmail.com",
              "name": "Vishnu",
              "phone": "6202992463"
            },
            {
              "email": "anita@gmail.com",
              "name": "Anita",
              "phone": "9876543210"
            }
          ],
          "file_id": "0b0f5c2e-5a0e-4d57-9e0c-2c3f1c8f9a11",
          "grade_id": "6adf3ebeacc7c2718b6b246d"
        }
      },
      "StudentLoginData": {
        "properties": {
          "access_token": {
            "type": "string",
            "title": "Access Token"
          },
          "refresh_token": {
            "type": "string",
            "title": "Refresh Token"
          },
          "token_type": {
            "type": "string",
            "title": "Token Type",
            "default": "bearer"
          },
          "expires_in": {
            "type": "integer",
            "title": "Expires In"
          },
          "user": {
            "$ref": "#/components/schemas/StudentUserResponse"
          }
        },
        "type": "object",
        "required": [
          "access_token",
          "refresh_token",
          "expires_in",
          "user"
        ],
        "title": "StudentLoginData"
      },
      "StudentLoginResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success"
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "data": {
            "$ref": "#/components/schemas/StudentLoginData"
          }
        },
        "type": "object",
        "required": [
          "success",
          "message",
          "data"
        ],
        "title": "StudentLoginResponse"
      },
      "StudentUsageSummaryData": {
        "properties": {
          "timezone": {
            "type": "string",
            "title": "Timezone"
          },
          "period_start": {
            "type": "string",
            "title": "Period Start"
          },
          "period_end": {
            "type": "string",
            "title": "Period End"
          },
          "daily_average_seconds": {
            "type": "integer",
            "title": "Daily Average Seconds"
          },
          "daily_average_minutes": {
            "type": "integer",
            "title": "Daily Average Minutes"
          },
          "daily_average_formatted": {
            "type": "string",
            "title": "Daily Average Formatted"
          },
          "weekly_total_seconds": {
            "type": "integer",
            "title": "Weekly Total Seconds"
          },
          "weekly_total_minutes": {
            "type": "integer",
            "title": "Weekly Total Minutes"
          },
          "weekly_total_formatted": {
            "type": "string",
            "title": "Weekly Total Formatted"
          },
          "today_total_seconds": {
            "type": "integer",
            "title": "Today Total Seconds"
          },
          "today_total_minutes": {
            "type": "integer",
            "title": "Today Total Minutes"
          },
          "today_total_formatted": {
            "type": "string",
            "title": "Today Total Formatted"
          },
          "today_session_count": {
            "type": "integer",
            "title": "Today Session Count"
          },
          "weekly_session_count": {
            "type": "integer",
            "title": "Weekly Session Count"
          },
          "daily_usage": {
            "items": {
              "$ref": "#/components/schemas/DailyUsageItem"
            },
            "type": "array",
            "title": "Daily Usage"
          }
        },
        "type": "object",
        "required": [
          "timezone",
          "period_start",
          "period_end",
          "daily_average_seconds",
          "daily_average_minutes",
          "daily_average_formatted",
          "weekly_total_seconds",
          "weekly_total_minutes",
          "weekly_total_formatted",
          "today_total_seconds",
          "today_total_minutes",
          "today_total_formatted",
          "today_session_count",
          "weekly_session_count",
          "daily_usage"
        ],
        "title": "StudentUsageSummaryData"
      },
      "StudentUsageSummaryResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message",
            "default": "Student usage analytics retrieved successfully"
          },
          "data": {
            "$ref": "#/components/schemas/StudentUsageSummaryData"
          }
        },
        "type": "object",
        "required": [
          "data"
        ],
        "title": "StudentUsageSummaryResponse"
      },
      "StudentUserResponse": {
        "properties": {
          "id": {
            "type": "string",
            "title": "Id"
          },
          "name": {
            "type": "string",
            "title": "Name"
          },
          "email": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Email"
          },
          "phone": {
            "type": "string",
            "title": "Phone"
          },
          "role": {
            "type": "string",
            "title": "Role"
          },
          "status": {
            "type": "string",
            "title": "Status"
          },
          "type": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Type"
          },
          "organisation_id": {
            "type": "string",
            "title": "Organisation Id"
          },
          "organisation_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Organisation Name"
          },
          "organisation_admin_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Organisation Admin Id"
          },
          "grade_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade Id"
          },
          "grade": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade"
          },
          "section": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Section"
          },
          "file_id": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "File Id"
          },
          "fcm_token": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Fcm Token"
          },
          "created_by": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Created By"
          },
          "created_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Created At"
          },
          "updated_at": {
            "anyOf": [
              {
                "type": "string",
                "format": "date-time"
              },
              {
                "type": "null"
              }
            ],
            "title": "Updated At"
          }
        },
        "type": "object",
        "required": [
          "id",
          "name",
          "phone",
          "role",
          "status",
          "organisation_id"
        ],
        "title": "StudentUserResponse"
      },
      "SubAdminTokenResponseSchema": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success"
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "access_token": {
            "type": "string",
            "title": "Access Token"
          },
          "refresh_token": {
            "type": "string",
            "title": "Refresh Token"
          },
          "token_type": {
            "type": "string",
            "title": "Token Type",
            "default": "bearer"
          },
          "expires_in": {
            "type": "integer",
            "title": "Expires In"
          },
          "refresh_token_expires_in": {
            "type": "integer",
            "title": "Refresh Token Expires In"
          },
          "subadmin": {
            "$ref": "#/components/schemas/OrganisationSubAdminLoginDataSchema"
          }
        },
        "type": "object",
        "required": [
          "success",
          "message",
          "access_token",
          "refresh_token",
          "expires_in",
          "refresh_token_expires_in",
          "subadmin"
        ],
        "title": "SubAdminTokenResponseSchema"
      },
      "SubjectAttemptItem": {
        "properties": {
          "attempt_id": {
            "type": "string",
            "title": "Attempt Id"
          },
          "attempt_number": {
            "type": "integer",
            "title": "Attempt Number"
          },
          "attempt_label": {
            "type": "string",
            "title": "Attempt Label"
          },
          "is_retest": {
            "type": "boolean",
            "title": "Is Retest"
          },
          "retest_number": {
            "anyOf": [
              {
                "type": "integer"
              },
              {
                "type": "null"
              }
            ],
            "title": "Retest Number"
          },
          "percentage": {
            "type": "number",
            "title": "Percentage"
          },
          "marks": {
            "type": "string",
            "title": "Marks"
          },
          "correct_answers": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Correct Answers"
          },
          "correct_count": {
            "anyOf": [
              {
                "type": "integer"
              },
              {
                "type": "null"
              }
            ],
            "title": "Correct Count"
          },
          "wrong_count": {
            "anyOf": [
              {
                "type": "integer"
              },
              {
                "type": "null"
              }
            ],
            "title": "Wrong Count"
          },
          "total_questions": {
            "anyOf": [
              {
                "type": "integer"
              },
              {
                "type": "null"
              }
            ],
            "title": "Total Questions"
          },
          "submitted_at": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Submitted At"
          },
          "submitted_date": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Submitted Date"
          },
          "submitted_time": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Submitted Time"
          },
          "time_taken": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Time Taken"
          },
          "time_taken_seconds": {
            "anyOf": [
              {
                "type": "integer"
              },
              {
                "type": "null"
              }
            ],
            "title": "Time Taken Seconds"
          }
        },
        "type": "object",
        "required": [
          "attempt_id",
          "attempt_number",
          "attempt_label",
          "is_retest",
          "percentage",
          "marks"
        ],
        "title": "SubjectAttemptItem"
      },
      "SubjectCreate": {
        "properties": {
          "subject_name": {
            "type": "string",
            "maxLength": 100,
            "minLength": 1,
            "title": "Subject Name"
          },
          "grade": {
            "type": "string",
            "minLength": 1,
            "title": "Grade"
          }
        },
        "type": "object",
        "required": [
          "subject_name",
          "grade"
        ],
        "title": "SubjectCreate"
      },
      "SubjectResultResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success"
          },
          "message": {
            "type": "string",
            "title": "Message"
          },
          "student": {
            "$ref": "#/components/schemas/SubjectResultStudent"
          },
          "subject": {
            "$ref": "#/components/schemas/SubjectResultSummary"
          },
          "tests": {
            "items": {
              "$ref": "#/components/schemas/SubjectTestItem"
            },
            "type": "array",
            "title": "Tests"
          }
        },
        "type": "object",
        "required": [
          "success",
          "message",
          "student",
          "subject"
        ],
        "title": "SubjectResultResponse"
      },
      "SubjectResultStudent": {
        "properties": {
          "student_id": {
            "type": "string",
            "title": "Student Id"
          },
          "student_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Student Name"
          }
        },
        "type": "object",
        "required": [
          "student_id"
        ],
        "title": "SubjectResultStudent"
      },
      "SubjectResultSummary": {
        "properties": {
          "subject_id": {
            "type": "string",
            "title": "Subject Id"
          },
          "subject_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Subject Name"
          },
          "average_score_percentage": {
            "anyOf": [
              {
                "type": "number"
              },
              {
                "type": "null"
              }
            ],
            "title": "Average Score Percentage"
          },
          "total_assigned_tests": {
            "type": "integer",
            "title": "Total Assigned Tests"
          },
          "attempted_tests": {
            "type": "integer",
            "title": "Attempted Tests"
          },
          "total_completed_tests": {
            "type": "integer",
            "title": "Total Completed Tests"
          },
          "total_attempts": {
            "type": "integer",
            "title": "Total Attempts"
          },
          "total_retests": {
            "type": "integer",
            "title": "Total Retests"
          },
          "message": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Message"
          }
        },
        "type": "object",
        "required": [
          "subject_id",
          "total_assigned_tests",
          "attempted_tests",
          "total_completed_tests",
          "total_attempts",
          "total_retests"
        ],
        "title": "SubjectResultSummary"
      },
      "SubjectTestItem": {
        "properties": {
          "assigned_test_id": {
            "type": "string",
            "title": "Assigned Test Id"
          },
          "test_id": {
            "type": "string",
            "title": "Test Id"
          },
          "test_name": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Test Name"
          },
          "is_attempted": {
            "type": "boolean",
            "title": "Is Attempted"
          },
          "is_completed": {
            "type": "boolean",
            "title": "Is Completed"
          },
          "total_attempts": {
            "type": "integer",
            "title": "Total Attempts"
          },
          "retests_taken": {
            "type": "integer",
            "title": "Retests Taken"
          },
          "latest_percentage": {
            "anyOf": [
              {
                "type": "number"
              },
              {
                "type": "null"
              }
            ],
            "title": "Latest Percentage"
          },
          "performance": {
            "$ref": "#/components/schemas/SubjectTestPerformance"
          },
          "attempts": {
            "items": {
              "$ref": "#/components/schemas/SubjectAttemptItem"
            },
            "type": "array",
            "title": "Attempts"
          }
        },
        "type": "object",
        "required": [
          "assigned_test_id",
          "test_id",
          "is_attempted",
          "is_completed",
          "total_attempts",
          "retests_taken",
          "performance"
        ],
        "title": "SubjectTestItem"
      },
      "SubjectTestPerformance": {
        "properties": {
          "status": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Status"
          },
          "message": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Message"
          },
          "percentage_points": {
            "anyOf": [
              {
                "type": "number"
              },
              {
                "type": "null"
              }
            ],
            "title": "Percentage Points"
          }
        },
        "type": "object",
        "title": "SubjectTestPerformance"
      },
      "SubjectUpdate": {
        "properties": {
          "subject_name": {
            "anyOf": [
              {
                "type": "string",
                "maxLength": 100,
                "minLength": 1
              },
              {
                "type": "null"
              }
            ],
            "title": "Subject Name"
          },
          "grade": {
            "anyOf": [
              {
                "type": "string",
                "minLength": 1
              },
              {
                "type": "null"
              }
            ],
            "title": "Grade"
          }
        },
        "type": "object",
        "title": "SubjectUpdate"
      },
      "SubmitTestRequest": {
        "properties": {
          "answers": {
            "items": {
              "$ref": "#/components/schemas/SubmittedAnswer"
            },
            "type": "array",
            "title": "Answers"
          }
        },
        "type": "object",
        "title": "SubmitTestRequest",
        "example": {
          "answers": [
            {
              "answer": "B",
              "question_id": "mcq_easy_1"
            },
            {
              "answer": true,
              "question_id": "truefalse_easy_1"
            },
            {
              "answer": "Your written answer",
              "question_id": "shortanswer_medium_1"
            }
          ]
        }
      },
      "SubmittedAnswer": {
        "properties": {
          "question_id": {
            "type": "string",
            "maxLength": 100,
            "minLength": 1,
            "title": "Question Id"
          },
          "answer": {
            "title": "Answer"
          }
        },
        "type": "object",
        "required": [
          "question_id"
        ],
        "title": "SubmittedAnswer",
        "description": "question_id : id returned by the start-test API (e.g. \"mcq_easy_1\")\nanswer      : MCQ -> \"A\" / \"B\" ...\n              True/False -> true / false\n              Short / Long answer -> text\n              (null / empty = not answered)"
      },
      "SyncOTPRequest": {
        "properties": {
          "candidate_id": {
            "type": "string",
            "title": "Candidate Id"
          },
          "organisation_id": {
            "type": "string",
            "title": "Organisation Id"
          },
          "phone": {
            "type": "string",
            "maxLength": 16,
            "minLength": 7,
            "title": "Phone"
          },
          "otp": {
            "type": "string",
            "maxLength": 6,
            "minLength": 6,
            "pattern": "^[A-Za-z]{6}$",
            "title": "Otp",
            "description": "Six-character mixed-case alphabetic OTP (A-Z, a-z).",
            "examples": [
              "aKtRpX"
            ]
          },
          "otp_expires_at": {
            "type": "string",
            "format": "date-time",
            "title": "Otp Expires At"
          }
        },
        "type": "object",
        "required": [
          "candidate_id",
          "organisation_id",
          "phone",
          "otp",
          "otp_expires_at"
        ],
        "title": "SyncOTPRequest"
      },
      "SyncOTPResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success"
          },
          "message": {
            "type": "string",
            "title": "Message"
          }
        },
        "type": "object",
        "required": [
          "success",
          "message"
        ],
        "title": "SyncOTPResponse"
      },
      "TokenResponseSchema": {
        "properties": {
          "message": {
            "type": "string",
            "title": "Message"
          },
          "access_token": {
            "type": "string",
            "title": "Access Token"
          },
          "refresh_token": {
            "type": "string",
            "title": "Refresh Token"
          },
          "token_type": {
            "type": "string",
            "title": "Token Type",
            "default": "bearer"
          },
          "expires_in": {
            "type": "integer",
            "title": "Expires In"
          },
          "refresh_token_expires_in": {
            "type": "integer",
            "title": "Refresh Token Expires In"
          },
          "admin": {
            "$ref": "#/components/schemas/OrganisationAdminResponseSchema"
          }
        },
        "type": "object",
        "required": [
          "message",
          "access_token",
          "refresh_token",
          "expires_in",
          "refresh_token_expires_in",
          "admin"
        ],
        "title": "TokenResponseSchema"
      },
      "UpdateFCMTokenRequest": {
        "properties": {
          "fcm_token": {
            "type": "string",
            "maxLength": 4096,
            "minLength": 32,
            "title": "Fcm Token",
            "description": "Firebase Cloud Messaging device registration token (minimum 32 characters)."
          }
        },
        "type": "object",
        "required": [
          "fcm_token"
        ],
        "title": "UpdateFCMTokenRequest"
      },
      "UpdateFCMTokenResponse": {
        "properties": {
          "success": {
            "type": "boolean",
            "title": "Success",
            "default": true
          },
          "message": {
            "type": "string",
            "title": "Message",
            "default": "FCM token updated successfully"
          }
        },
        "type": "object",
        "title": "UpdateFCMTokenResponse"
      },
      "ValidationError": {
        "properties": {
          "loc": {
            "items": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "integer"
                }
              ]
            },
            "type": "array",
            "title": "Location"
          },
          "msg": {
            "type": "string",
            "title": "Message"
          },
          "type": {
            "type": "string",
            "title": "Error Type"
          },
          "input": {
            "title": "Input"
          },
          "ctx": {
            "type": "object",
            "title": "Context"
          }
        },
        "type": "object",
        "required": [
          "loc",
          "msg",
          "type"
        ],
        "title": "ValidationError"
      },
      "VerifyOTPRequest": {
        "properties": {
          "phone": {
            "type": "string",
            "maxLength": 20,
            "minLength": 8,
            "title": "Phone"
          },
          "otp": {
            "type": "string",
            "maxLength": 6,
            "minLength": 6,
            "pattern": "^[A-Za-z]{6}$",
            "title": "Otp",
            "description": "Six-character mixed-case alphabetic OTP (A-Z, a-z).",
            "examples": [
              "aKtRpX"
            ]
          },
          "fcm_token": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ],
            "title": "Fcm Token",
            "description": "Firebase Cloud Messaging device registration token (minimum 32 characters). Pass null or omit if unavailable.",
            "examples": [
              null
            ]
          }
        },
        "type": "object",
        "required": [
          "phone",
          "otp"
        ],
        "title": "VerifyOTPRequest"
      },
      "ApiResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string",
            "example": "Operation successful"
          },
          "data": {
            "type": "object",
            "nullable": true
          }
        }
      }
    },
    "securitySchemes": {
      "HTTPBearer": {
        "type": "http",
        "scheme": "bearer"
      },
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
        "description": "Enter your JWT Bearer token to authorize requests."
      }
    }
  }
};

export const getSwaggerHtml = () => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ReckomateAI Organisation Backend - Swagger UI</title>
  <link rel="stylesheet" type="text/css" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui.css" />
  <link rel="icon" type="image/png" href="https://fastapi.tiangolo.com/img/favicon.png" />
  <style>
    html {
      box-sizing: border-box;
      overflow: -moz-scrollbars-vertical;
      overflow-y: scroll;
    }
    *, *:before, *:after {
      box-sizing: inherit;
    }
    body {
      margin: 0;
      background: #fafafa;
    }
    .topbar {
      display: none;
    }
    .swagger-ui .info {
      margin: 25px 0;
    }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui-bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.18.2/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function() {
      window.ui = SwaggerUIBundle({
        url: "/openapi.json",
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout",
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: "list",
        filter: true
      });
    };
  </script>
</body>
</html>`;

export default { openApiSpec, getSwaggerHtml };
