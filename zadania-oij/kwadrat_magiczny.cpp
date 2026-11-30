// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kwadrat magiczny (mag) - XX OIJ, I etap

    Obserwacje:
    1. Kolumna k (czytana z góry na dół) ma być tym samym napisem co wiersz k (czytany od lewej),
       czyli a[i][k] = a[k][i] dla wszystkich i, k. Kwadrat magiczny to po prostu tablica
       symetryczna względem przekątnej.
    2. Pola rozpadają się na niezależne pary {(i,j), (j,i)} (pole na przekątnej to "para" z samym sobą).
       Każdą parę rozstrzygamy osobno:
       - dwie różne litery  -> sprzeczność, odpowiedź NIE,
       - litera i '?'       -> '?' zamieniamy na tę literę,
       - dwa '?'            -> wpisujemy dowolną literę (np. 'Z', jak w przykładzie).
    3. Jeśli żadna para nie jest sprzeczna, tak uzupełniona tablica jest symetryczna, czyli magiczna.
    Złożoność: O(5 * 5).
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

const int N = 5;

void solve(){
    vector<string> a(N);
    for(auto &s : a) cin >> s;

    // każda para pól symetrycznych względem przekątnej (j >= i) musi mieć tę samą literę
    for(int i = 0; i < N; i++){
        for(int j = i; j < N; j++){
            char &x = a[i][j], &y = a[j][i];
            if(x == '?' && y == '?') x = y = 'Z';               // oba zamazane - dowolna litera
            else if(x == '?') x = y;                            // przepisujemy znaną literę
            else if(y == '?') y = x;
            else if(x != y){ cout << "NIE" << endl; return; }   // dwie różne litery - sprzeczność
        }
    }

    for(auto &s : a) cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
