GET_DEALS_BOARD_QUERY = """
query GetDealsBoard($boardId: ID!) {
  boards(ids: [$boardId]) {
    id
    name
    columns {
      id
      title
    }
    items_page(limit: 500) {
      items {
        id
        name
        column_values {
          id
          text
          value
        }
      }
    }
  }
}
"""

GET_WORK_ORDERS_BOARD_QUERY = """
query GetWorkOrdersBoard($boardId: ID!) {
  boards(ids: [$boardId]) {
    id
    name
    columns {
      id
      title
    }
    items_page(limit: 500) {
      items {
        id
        name
        column_values {
          id
          text
          value
        }
      }
    }
  }
}
"""
