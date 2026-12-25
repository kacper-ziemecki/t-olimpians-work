// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. 5! = 120 < 2^7, wiec 7 porownan (wszystkie za darmo) ma szanse wystarczyc.
// 2. Porownujemy dwie pary, a potem ich ciezsze monety (3 porownania). Dostajemy a < b < d oraz c < d.
// 3. Wstawiamy E binarnie do (a, b, d): 2 porownania.
// 4. Wstawiamy c binarnie do monet lzejszych od d, a tych jest najwyzej 3: 2 porownania. Razem 7.
// 5. To zadanie z biblioteka: zamiast main piszemy procedure sortujMonety.
#include<bits/stdc++.h>
#include "mon.h"
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

// wstawia monete x miedzy pierwsze k monet posortowanego ciagu v
void wstaw(vector<char> &v, int k, char x){
    int l = 0, r = k;
    while(l < r){
        int m = (l + r) / 2;
        if(lzejsza(x, v[m])) r = m;
        else l = m + 1;
    }
    v.insert(v.begin() + l, x);
}

void sortujMonety(){
    char a = 'A', b = 'B', c = 'C', d = 'D';
    if(!lzejsza(a, b)) swap(a, b);
    if(!lzejsza(c, d)) swap(c, d);
    if(!lzejsza(b, d)){         // para z ciezsza moneta ma byc druga
        swap(a, c);
        swap(b, d);
    }
    vector<char> v = {a, b, d};
    wstaw(v, 3, 'E');
    wstaw(v, find(v.begin(), v.end(), d) - v.begin(), c);
    wynik(v[0], v[1], v[2], v[3], v[4]);
}
