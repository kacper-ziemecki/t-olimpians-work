// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ustawiamy beczki od dolu: najpierw wszystkie c, potem wszystkie n - zielone same zostana na koncu.
//    Niech i bedzie pierwsza nieustawiona pozycja, a L liczba beczek od i do konca.
// 2. Przenoszenie trojki z pozycji i to obrot koncowki o 3. Jesli szukana beczka jest w odleglosci j od i
//    i j dzieli sie przez 3, to po j/3 takich ruchach trafi na pozycje i.
// 3. W przeciwnym razie jednym ruchem przenosimy trojke zawierajaca szukana beczke tak, aby na koncu pochylni
//    jej odleglosc od i dzielila sie przez 3 (z trzech kolejnych pozycji dokladnie jedna jest dobra).
// 4. Trzy beczki zielone gwarantuja, ze zawsze jest co najmniej trojka do przeniesienia.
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
    int l, i = 0;
    cin >> l;
    string s(l, ' ');
    for(char &c : s) cin >> c;

    for(char kolor : string("cn"))
        for(int ile = count(s.begin(), s.end(), kolor); ile > 0; ){
            int L = l - i, j = 0;
            while(j < L && s[i + j] != kolor) j += 3; // beczka w odleglosci podzielnej przez 3
            if(j < L){
                for(int r = 0; r < j / 3; r++) cout << i + 1 << endl;
                rotate(s.begin() + i, s.begin() + i + j, s.end());
                i++;
                ile--;
                continue;
            }
            int k = (3 - L % 3) % 3; // ktora w trojce ma byc szukana beczka
            int p = 0;               // poczatek trojki (domyslnie zwykly obrot)
            for(j = k; j - k <= L - 3; j++)
                if(s[i + j] == kolor){
                    p = j - k;
                    break;
                }
            cout << i + p + 1 << endl;
            rotate(s.begin() + i + p, s.begin() + i + p + 3, s.end());
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
