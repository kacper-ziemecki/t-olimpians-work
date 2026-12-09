// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Centrala telefoniczna (cen) - II OIG, etap III

    Obserwacje:
    1. Wieża o wysokości h kosztuje 0 + 1 + ... + (h - 1) = h (h - 1) / 2 i ma zasięg h k.
    2. Koło jest wypukłe, więc mieszkanie jest pokryte wtedy i tylko wtedy, gdy pokryte są
       wszystkie jego wierzchołki: h k >= sqrt(D), D = max (x^2 + y^2) po wierzchołkach.
       Najmniejsza taka wysokość to h_i = ceil(R / k), gdzie R = ceil(sqrt(D)) (liczony
       dokładnie, całkowitoliczbowo).
    3. Zysk rośnie tylko w punktach h_i, a koszt jest niemalejący, więc optymalne h jest
       jednym z h_i - sortujemy mieszkania po h_i i sprawdzamy kolejne progi.
    Złożoność: O(suma m_i + n log n).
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

long long sufit_pierwiastka(long long D){ // ceil(sqrt(D))
    long long r = sqrtl((long double)D);
    while(r > 0 && r * r > D) r--;
    while((r + 1) * (r + 1) <= D) r++;
    return r * r == D ? r : r + 1;
}

void solve(){
    int n;
    long long k;
    cin >> n >> k;
    vector<pair<long long, long long>> dom(n); // {potrzebna wysokość, abonament}
    for(auto &[h, p] : dom){
        int m;
        cin >> m >> p;
        long long D = 0;
        for(int j = 0; j < m; j++){
            long long x, y;
            cin >> x >> y;
            D = max(D, x * x + y * y);
        }
        h = (sufit_pierwiastka(D) + k - 1) / k;
    }
    sort(dom.begin(), dom.end());
    long long suma = 0, wynik = 0;
    for(int i = 0; i < n; i++){
        suma += dom[i].second;
        long long h = dom[i].first;
        if(i + 1 < n && dom[i + 1].first == h) continue; // dobieramy wszystkie z tym samym h
        wynik = max(wynik, suma - h * (h - 1) / 2);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
