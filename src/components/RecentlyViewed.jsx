// import React from 'react'

function RecentlyViewed() {
    return (
        <div className="w-full rounded-2xl bg-white p-4">
            <h2 className="font-bold">Recently Viewed</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <img className="aspect-square w-full rounded-xl cursor-pointer hover:border hover:border-purple-500" src="baby-hat.png" alt="baby hat" />
                <img className="aspect-square w-full rounded-xl cursor-pointer hover:border hover:border-purple-500" src="baby-mittens.png" alt="baby pajama" />
                <img className="aspect-square w-full rounded-xl cursor-pointer hover:border hover:border-purple-500" src="bib-set.png" alt="baby hat" />
                <img className="aspect-square w-full rounded-xl cursor-pointer hover:border hover:border-purple-500" src="nursary_avatar.jpg" alt="baby hat" />
            </div>
        </div>
    )
}

export default RecentlyViewed
