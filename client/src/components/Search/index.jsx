import React from 'react';
import './index.css';

const Search = ({ value, onSearch, placeholder, width }) => {
    return (
        <div className="search" style={{ width: width ? width : '' }}>
            <img src="/images/search.svg" alt="" className="search-icon" />
            <input
                type="text"
                placeholder={placeholder || "Search"}
                className="search-input"
                onChange={(e) => onSearch(e.target.value)}
                defaultValue={value}
            />
        </div>
    );
};

export default Search;