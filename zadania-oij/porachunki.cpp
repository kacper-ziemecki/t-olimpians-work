// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Porachunki (por) - IV OIG, etap I

    Obserwacje:
    1. Pracownicy tworzą cykl. Niech d_i = b_i - a_i (nadwyżka) i F_i = d_1 + ... + d_i.
       Przepływ przez krawędź (i, i+1) wynosi F_i - c dla pewnej stałej c (c to przepływ
       przez krawędź (n, 1)), bo każdy oddaje dokładnie swoją nadwyżkę.
    2. Transakcji jest tyle, ile krawędzi z niezerowym przepływem (każdą krawędź obsługuje
       jedna transakcja). Najlepiej wybrać c równe najczęstszej wartości wśród F_i:
       wynik = n - (największa krotność wartości F_i).
    3. Zawsze co najmniej jedna krawędź ma przepływ 0, więc przepływ jest acykliczny i da się
       go zrealizować kolejno (każdy oddaje po otrzymaniu wpływów) - odpowiedź NIE nie
       występuje przy równych sumach.
    Złożoność: O(n log n).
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
    vector<int> F(n);
    long long s = 0;
    for(int i = 0; i < n; i++){
        int a, b;
        cin >> a >> b;
        s += b - a;
        F[i] = s;
    }
    if(s != 0){ cout << "NIE" << endl; return; }
    sort(F.begin(), F.end());
    int best = 0;
    for(int i = 0, j; i < n; i = j){ // najdłuższy blok równych wartości
        for(j = i; j < n && F[j] == F[i]; j++);
        best = max(best, j - i);
    }
    cout << n - best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
