// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Reforma drogowa (ref) - XVIII OIJ, III etap

    Obserwacje:
    1. Niech C = liczba spójnych składowych. Jedno przeniesienie (usuń drogę, dodaj drogę) zmniejsza
       liczbę składowych co najwyżej o 1, więc potrzeba co najmniej C - 1 przeniesień.
    2. Las rozpinający ma N - C krawędzi, więc dokładnie (N - 1) - (N - C) = C - 1 dróg jest zbędnych
       (zamykają cykl). Ich usunięcie nie rozspójnia żadnej składowej.
    3. DSU: droga łącząca miasta z tej samej składowej jest zbędna. i-tą zbędną drogę przenosimy
       między reprezentanta składowej i oraz reprezentanta składowej i + 1. Wynik = C - 1.
    Złożoność: O(N log N) (DSU z łączeniem według rozmiaru i kompresją ścieżek).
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

vector<int> rodzic, rozm;

int znajdz(int x){
    while(rodzic[x] != x){
        rodzic[x] = rodzic[rodzic[x]]; // skracamy ścieżkę
        x = rodzic[x];
    }
    return x;
}

void solve(){
    int n;
    cin >> n;
    rodzic.resize(n + 1);
    iota(rodzic.begin(), rodzic.end(), 0);
    rozm.assign(n + 1, 1);

    vector<int> zbedne; // numery dróg zamykających cykl (obs. 2)
    for(int i = 1; i <= n - 1; i++){
        int u, v;
        cin >> u >> v;
        u = znajdz(u), v = znajdz(v);
        if(u == v){ zbedne.pb(i); continue; }
        if(rozm[u] < rozm[v]) swap(u, v);
        rodzic[v] = u;
        rozm[u] += rozm[v];
    }

    vector<int> rep; // po jednym mieście z każdej składowej
    for(int v = 1; v <= n; v++)
        if(znajdz(v) == v) rep.pb(v);

    cout << rep.size() - 1 << endl; // = zbedne.size()
    for(int i = 0; i + 1 < (int)rep.size(); i++)
        cout << zbedne[i] << ' ' << rep[i] << ' ' << rep[i + 1] << endl; // obs. 3
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
