// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prawie Hanoi (phn) - XX OIJ, III etap

    Obserwacje:
    1. Grupa klocków rosnąca od góry po przełożeniu nadal jest rosnąca od góry
       (kolejność się nie zmienia), więc można ją potem przełożyć z powrotem jednym ruchem.
    2. Na polu 3 budujemy jeden stos posortowany rosnąco od góry. Wstawiamy do niego kolejno klocki
       zdejmowane z góry pola 1. Gdy wstawiamy v: j klocków mniejszych od v leży na samej górze
       pola 3 (bo stos jest posortowany) - przekładamy je jednym ruchem na pole 2, kładziemy v
       na pole 3 (pod nim jest klocek większy od v albo pustka) i jednym ruchem wracamy z j klockami.
       To najwyżej 3 ruchy na klocek (1 ruch, gdy j = 0).
    3. Na koniec pole 3 to 1, 2, ..., N od góry - przekładamy klocki po jednym na pole 2
       (N ruchów), więc na polu 2 leżą 1, 2, ..., N od dołu.
    4. Razem co najwyżej 3N + N = 4N <= 10N <= K ruchów. j = liczba klocków na polu 3
       mniejszych od v - liczymy drzewem pbds (order_of_key).
    Złożoność: O(N log N).
*/
#include<bits/stdc++.h>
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

void solve(){
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for(auto &x : a) cin >> x; // od dołu do góry

    pbds pole3; // klocki leżące na polu 3 (zawsze posortowane rosnąco od góry)
    vector<array<int, 3>> ruchy;
    for(int i = n - 1; i >= 0; i--){ // bierzemy klocki z góry pola 1
        int v = a[i];
        int j = pole3.order_of_key(v); // tyle klocków mniejszych od v leży na górze pola 3
        if(j > 0) ruchy.pb({3, 2, j});  // odkładamy je na bok
        ruchy.pb({1, 3, 1});            // v ląduje na klocku większym od siebie
        if(j > 0) ruchy.pb({2, 3, j});  // i wracamy z mniejszymi klockami na v (obs. 2)
        pole3.insert(v);
    }
    for(int i = 0; i < n; i++) ruchy.pb({3, 2, 1}); // 1, 2, ..., N po kolei na pole 2 (obs. 3)

    cout << ruchy.size() << endl;
    for(auto &r : ruchy) cout << r[0] << ' ' << r[1] << ' ' << r[2] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
