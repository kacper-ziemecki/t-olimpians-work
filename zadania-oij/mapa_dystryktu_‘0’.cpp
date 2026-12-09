// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Mapa Dystryktu ‘0’ (mapa) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Szlaki wychodzące z jednego miasta muszą mieć różne kolory, więc potrzeba co najmniej
       tylu kolorów, ile wynosi największy stopień wierzchołka.
    2. Drzewo jest grafem dwudzielnym, więc tyle kolorów wystarcza (tw. Königa; w drzewie łatwo
       też kolorować zachłannie DFS-em). Dla N = 1 nie ma dróg - wynik 0.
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
    vector<int> deg(n + 1, 0);
    for(int i = 0; i < n - 1; i++){
        int a, b;
        cin >> a >> b;
        deg[a]++; deg[b]++;
    }
    cout << *max_element(deg.begin(), deg.end()) << endl; // maksymalny stopień
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
