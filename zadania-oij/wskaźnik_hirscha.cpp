// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wskaźnik Hirscha (wsk) - X OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Wskaźnik h wymaga h prac z co najmniej h cytowaniami. Najtaniej: h najkrótszych prac spośród
       tych z x >= h. To koszt K(h) (lub nieskończoność, gdy takich prac jest mniej niż h).
    2. K(h) jest niemalejące: dla h + 1 wybieramy z mniejszego zbioru i więcej prac.
    3. K liczymy dla h od n do 1: dokładamy prace z x = h do kopca maksimów i wyrzucamy największe,
       aż zostanie h prac. Wyrzucone nigdy nie wrócą, bo zbiór tylko rośnie, a h maleje.
    4. Zapytanie z: największe h z K(h) <= z (wyszukiwanie binarne).
    Złożoność: O((n + t) log n).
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
    int n, t;
    cin >> n >> t;
    vector<vector<long long>> prace(n + 1);
    for(int i = 0; i < n; i++){
        int x; long long y;
        cin >> x >> y;
        prace[x].pb(y);
    }
    const long long INF = LLONG_MAX;
    vector<long long> K(n + 1, INF);
    K[0] = 0;
    priority_queue<long long> kopiec;
    long long suma = 0;
    for(int h = n; h >= 1; h--){
        for(long long y : prace[h]){ kopiec.push(y); suma += y; }
        while((int)kopiec.size() > h){ suma -= kopiec.top(); kopiec.pop(); }
        if((int)kopiec.size() == h) K[h] = suma;
    }
    while(t--){
        long long z;
        cin >> z;
        cout << upper_bound(K.begin(), K.end(), z) - K.begin() - 1 << endl; // K niemalejące
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
