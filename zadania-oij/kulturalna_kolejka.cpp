// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kulturalna kolejka (kul) - XVIII OIJ, II etap

    Obserwacje:
    1. Nikt nikogo nie wyprzedza. Numerujemy ludzi od strony sklepu: człowiek i stoi na płytce p_i
       (płytki 1..N, sklep to "płytka" N + 1), T_i = sekunda, w której wchodzi do sklepu.
    2. Wszyscy ruszają się jednocześnie: człowiek wchodzi na płytkę y w sekundzie t tylko wtedy, gdy
       na początku tej sekundy płytka była pusta, czyli poprzednik zszedł z niej najpóźniej w t - 1.
       Na płytkę N człowiek i wejdzie więc najwcześniej w T_{i-1} + 1, a do sklepu w T_{i-1} + 2.
    3. Bez przeszkód doszedłby w N + 1 - p_i sekund. Czekanie gdzieś w środku nie daje więcej niż
       czekanie przed płytką N, bo poprzednik potrzebuje co najmniej sekundy na każdą płytkę. Stąd:
       T_1 = N + 1 - p_1,  T_i = max(N + 1 - p_i, T_{i-1} + 2).
    4. Odpowiedź to T ostatniego człowieka (pierwszy znak X w napisie).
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
    string s;
    cin >> n >> s;
    int T = -1; // czas wejścia poprzednika (-1 = jeszcze nikogo)
    for(int j = n - 1; j >= 0; j--) // od sklepu (koniec napisu) do końca kolejki
        if(s[j] == 'X'){
            int bezPrzeszkod = n - j; // N + 1 - p, gdzie p = j + 1
            T = (T < 0 ? bezPrzeszkod : max(bezPrzeszkod, T + 2)); // obs. 3
        }
    cout << T << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
