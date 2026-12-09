// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bankiet (ban) - I OIG, etap II

    Obserwacje:
    1. "Kto siedzi po lewej" to funkcja na gościach; goście przy jednym okrągłym stole
       tworzą cykl tej funkcji (samotny gość siedzi "obok siebie").
    2. Liczba stołów = liczba cykli. Przechodzimy po kolejnych gościach, idąc po strzałkach
       do już odwiedzonego wierzchołka; nowy cykl znaleźliśmy, gdy zamknęliśmy ścieżkę
       z bieżącego przejścia (działa także, gdyby funkcja nie była permutacją).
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
    vector<int> lewy(n + 1);
    for(int i = 1; i <= n; i++) cin >> lewy[i];
    vector<int> kto(n + 1, 0); // numer przejścia, w którym odwiedziliśmy gościa
    int stoly = 0;
    for(int i = 1; i <= n; i++){
        int v = i;
        while(!kto[v]){
            kto[v] = i;
            v = lewy[v];
        }
        if(kto[v] == i) stoly++; // domknęliśmy nowy cykl
    }
    cout << stoly << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
