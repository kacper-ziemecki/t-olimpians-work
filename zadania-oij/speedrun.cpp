// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Speedrun (spe) - XIV OIJ, II etap

    Obserwacje:
    1. Poziomy i krawędzie i -> T_i tworzą graf funkcyjny: z każdego startu idziemy ścieżką,
       aż wpadniemy w cykl - gra kończy się po przejściu całego cyklu (wracamy do odwiedzonego poziomu).
    2. Start na ogonie prowadzącym do cyklu kosztuje dodatkowo poziomy z ogona, więc zawsze
       opłaca się startować na cyklu. Koszt startu na cyklu = suma numerów poziomów cyklu.
    3. Odpowiedź = minimalna suma numerów po wszystkich cyklach. Cykle znajdujemy kolorowaniem
       (0 - nieodwiedzony, 1 - na bieżącej ścieżce, 2 - przetworzony).
    Złożoność: O(N).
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
    int n;
    cin >> n;
    vector<int> t(n + 1), color(n + 1, 0);
    for(int i = 1; i <= n; i++) cin >> t[i];
    long long best = LLONG_MAX;
    for(int s = 1; s <= n; s++){
        if(color[s]) continue;
        vector<int> path;
        int v = s;
        while(color[v] == 0){ color[v] = 1; path.pb(v); v = t[v]; }
        if(color[v] == 1){ // v leży na nowym cyklu
            long long sum = 0;
            int u = v;
            do{ sum += u; u = t[u]; } while(u != v);
            best = min(best, sum);
        }
        for(int u : path) color[u] = 2;
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
