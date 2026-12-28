// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zlozenie r z zamiana wartosci a i b laczy ich cykle, jesli byly rozne, a rozcina cykl, jesli byl wspolny.
// 2. Najpierw n-1 pytaniami doprowadzamy do tego, ze r = q(p) jest jednym cyklem: dla kazdego i, ktore nie jest na cyklu z 0, dokladamy zamiane 0 i i.
// 3. Zamiana 0 i b w jednym cyklu rozcina go na czesc od 0 do elementu tuz przed b oraz czesc od b. Pytanie o 0 i x mowi wiec, czy x lezy na cyklu przed b.
// 4. To zwykle porownanie, wiec kolejnosc elementow na cyklu znajdujemy sortowaniem przez wstawianie z wyszukiwaniem binarnym: okolo 3990 pytan dla n = 500.
// 5. Razem ponizej 4500 pytan. Z cyklu znamy r, a p(i) = q^-1(r(i)).
#include<bits/stdc++.h>
#include "perlib.h"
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

int n;

// q zlozone z zamiana wartosci a i b
vector<int> swapped(vector<int> q, int a, int b){
    for(int& x : q){
        if(x == a) x = b;
        else if(x == b) x = a;
    }
    return q;
}

void solve(){
    n = daj_n();
    vector<int> q(n);
    iota(q.begin(),q.end(), 0);
    // laczymy wszystko w jeden cykl
    for(int i = 1; i < n; i++) if(!zapytaj(q, 0, i)) q = swapped(q, 0, i);
    // porzadek na cyklu po 0
    vector<int> ord;
    for(int x = 1; x < n; x++){
        int lo = 0, hi = (int)ord.size();
        while(lo < hi){
            int mid = (lo + hi) / 2;
            if(zapytaj(swapped(q, 0, ord[mid]), 0, x)) hi = mid; // x przed ord[mid]
            else lo = mid + 1;
        }
        ord.insert(ord.begin() + lo, x);
    }
    ord.insert(ord.begin(), 0);
    vector<int> inv(n), p(n);
    for(int i = 0; i < n; i++) inv[q[i]] = i;
    for(int i = 0; i < n; i++) p[ord[i]] = inv[ord[(i + 1) % n]];
    odpowiedz(p);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
